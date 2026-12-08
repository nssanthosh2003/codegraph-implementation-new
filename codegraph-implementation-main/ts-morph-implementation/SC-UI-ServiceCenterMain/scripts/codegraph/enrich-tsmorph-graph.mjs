#!/usr/bin/env node

import { createHash } from 'node:crypto'
import {
  existsSync,
  readFileSync,
  writeFileSync
} from 'node:fs'
import {
  dirname,
  join,
  resolve
} from 'node:path'
import { fileURLToPath } from 'node:url'


// ==================================================
// PATHS
// ==================================================

const root = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..'
)

const graphPath = join(
  root,
  'tsmorph-out',
  'graph.json'
)

const semanticPath = join(
  root,
  'tsmorph-out',
  'semantic.json'
)

const tokenPath = join(
  root,
  'tsmorph-out',
  'token-usage.json'
)

const localEnvPath = join(
  root,
  'scripts',
  'codegraph',
  '.env.codegraph'
)
const sharedEnvPath = resolve(root, '..', '..', '.env.codegraph')
const envPath = process.env.CODEGRAPH_ENV_PATH
  ? resolve(process.env.CODEGRAPH_ENV_PATH)
  : existsSync(sharedEnvPath) ? sharedEnvPath : localEnvPath


// ==================================================
// LOAD ENVIRONMENT VARIABLES
// ==================================================

if (existsSync(envPath)) {
  process.loadEnvFile(envPath)
}


// ==================================================
// COMMAND-LINE FLAGS
// ==================================================

const flags = Object.fromEntries(
  process.argv
    .slice(2)
    .filter(argument =>
      argument.startsWith('--')
    )
    .map(argument => {
      const [key, value] =
        argument.slice(2).split('=')

      return [
        key,
        value ?? true
      ]
    })
)

const limit = Number(
  flags.limit ?? Infinity
)

const concurrency = Number(
  flags.concurrency ?? 4
)

const filter =
  typeof flags.filter === 'string'
    ? flags.filter
    : ''

const manifestFiles =
  typeof flags.manifest === 'string'
    ? new Set(JSON.parse(readFileSync(resolve(flags.manifest), 'utf8')).files)
    : null

const dryRun = Boolean(
  flags['dry-run']
)

const force = Boolean(
  flags.force
)

const buildFlows = Boolean(
  flags.flows
)

const MAX_CHARS = 24000
const MAX_FLOW_DEPTH = 3
const MAX_FLOW_FILES = 25


// ==================================================
// AZURE OPENAI CONFIGURATION
// ==================================================

const endpoint =
  process.env.AZURE_OPENAI_ENDPOINT
    ?.replace(/\/+$/, '')

const apiKey =
  process.env.AZURE_OPENAI_API_KEY

const deployment =
  process.env.AZURE_OPENAI_DEPLOYMENT

const apiVersion =
  process.env.AZURE_OPENAI_API_VERSION
  ?? '2024-10-21'


// ==================================================
// VALIDATION
// ==================================================

if (
  !dryRun &&
  !(endpoint && apiKey && deployment)
) {
  console.error(
    'Azure OpenAI configuration is missing.'
  )

  console.error(
    'Create scripts/codegraph/.env.codegraph first.'
  )

  process.exit(1)
}

if (!existsSync(graphPath)) {
  console.error(
    'tsmorph-out/graph.json not found.'
  )

  console.error(
    'Run build-tsmorph-graph.mjs first.'
  )

  process.exit(1)
}


// ==================================================
// LOAD GRAPH
// ==================================================

const graph = JSON.parse(
  readFileSync(
    graphPath,
    'utf8'
  )
)


// ==================================================
// LOAD EXISTING SEMANTIC DATA
// ==================================================

const store =
  existsSync(semanticPath)

    ? JSON.parse(
        readFileSync(
          semanticPath,
          'utf8'
        )
      )

    : {
        schema_version: 1,

        generator:
          'ts-morph + Azure OpenAI',

        files: {},

        flows: {}
      }


// Handle an older semantic file that might
// not contain the flows object.

store.files ??= {}
store.flows ??= {}


// ==================================================
// TOKEN STATISTICS
// ==================================================

const tokenStats = {
  approach: 'ts-morph-with-llm',

  started_at:
    new Date().toISOString(),

  completed_at: null,

  requests: 0,

  file_summary_requests: 0,

  flow_requests: 0,

  prompt_tokens: 0,

  completion_tokens: 0,

  total_tokens: 0,

  file_summary_prompt_tokens: 0,

  file_summary_completion_tokens: 0,

  file_summary_total_tokens: 0,

  flow_prompt_tokens: 0,

  flow_completion_tokens: 0,

  flow_total_tokens: 0,

  failures: 0,

  file_summary_failures: 0,

  flow_failures: 0
}


// ==================================================
// HASH FUNCTION
// ==================================================

const sha = text =>
  createHash('sha1')
    .update(text)
    .digest('hex')


// ==================================================
// SAVE FUNCTIONS
// ==================================================

function saveSemantic() {
  writeFileSync(
    semanticPath,
    JSON.stringify(
      store,
      null,
      2
    ),
    'utf8'
  )
}


function saveTokenStats() {
  tokenStats.completed_at =
    new Date().toISOString()

  writeFileSync(
    tokenPath,
    JSON.stringify(
      tokenStats,
      null,
      2
    ),
    'utf8'
  )
}


// ==================================================
// AZURE OPENAI FUNCTION
// ==================================================

async function chat(
  systemPrompt,
  userPrompt,
  requestType
) {
  const url =
    `${endpoint}/openai/deployments/` +
    `${deployment}/chat/completions` +
    `?api-version=${apiVersion}`

  for (
    let attempt = 1;
    attempt <= 5;
    attempt++
  ) {
    const response = await fetch(
      url,
      {
        method: 'POST',

        headers: {
          'Content-Type':
            'application/json',

          'api-key':
            apiKey
        },

        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: userPrompt
            }
          ],

          response_format: {
            type: 'json_object'
          },

          temperature: 0.1
        })
      }
    )


    // Retry when Azure is rate limiting
    // or experiencing a temporary error.

    if (
      response.status === 429 ||
      response.status >= 500
    ) {
      const retryAfter =
        Number(
          response.headers.get(
            'retry-after'
          )
        )

      const waitMilliseconds =
        retryAfter * 1000 ||
        2000 * attempt

      console.log(
        `Azure returned ${response.status}. ` +
        `Retrying after ` +
        `${waitMilliseconds} ms...`
      )

      await new Promise(resolvePromise =>
        setTimeout(
          resolvePromise,
          waitMilliseconds
        )
      )

      continue
    }


    if (!response.ok) {
      const responseText =
        await response.text()

      throw new Error(
        `Azure OpenAI ` +
        `${response.status}: ` +
        responseText.slice(0, 300)
      )
    }


    const data =
      await response.json()


    // ----------------------------------------------
    // GENERAL TOKEN COUNTING
    // ----------------------------------------------

    const promptTokens =
      data.usage?.prompt_tokens ?? 0

    const completionTokens =
      data.usage?.completion_tokens ?? 0

    const totalTokens =
      data.usage?.total_tokens ?? 0


    tokenStats.requests++

    tokenStats.prompt_tokens +=
      promptTokens

    tokenStats.completion_tokens +=
      completionTokens

    tokenStats.total_tokens +=
      totalTokens


    // ----------------------------------------------
    // FILE-SUMMARY TOKEN COUNTING
    // ----------------------------------------------

    if (requestType === 'file') {
      tokenStats.file_summary_requests++

      tokenStats
        .file_summary_prompt_tokens +=
          promptTokens

      tokenStats
        .file_summary_completion_tokens +=
          completionTokens

      tokenStats
        .file_summary_total_tokens +=
          totalTokens
    }


    // ----------------------------------------------
    // FLOW TOKEN COUNTING
    // ----------------------------------------------

    if (requestType === 'flow') {
      tokenStats.flow_requests++

      tokenStats.flow_prompt_tokens +=
        promptTokens

      tokenStats
        .flow_completion_tokens +=
          completionTokens

      tokenStats.flow_total_tokens +=
        totalTokens
    }


    saveTokenStats()


    const responseContent =
      data.choices?.[0]
        ?.message
        ?.content

    if (!responseContent) {
      throw new Error(
        'Azure OpenAI returned no content.'
      )
    }


    return JSON.parse(
      responseContent
    )
  }


  throw new Error(
    'Azure OpenAI retries exhausted.'
  )
}


// ==================================================
// FILE DESCRIPTION PROMPT
// ==================================================

const FILE_PROMPT = `
You document a Next.js/TypeScript application
for software engineers.

Describe what the supplied source file DOES
at runtime.

Use only the source code provided.
Do not guess about code you cannot see.

Return JSON exactly in this structure:

{
  "summary": "1-2 sentence technical summary",

  "business_function":
    "the user or business capability supported",

  "responsibilities": [
    "responsibility"
  ],

  "inputs": [
    "props, parameters, requests or state"
  ],

  "outputs_and_side_effects": [
    "rendering, API calls, store updates, state changes or navigation"
  ],

  "key_symbols": [
    {
      "name": "symbol name",
      "does": "what this symbol does"
    }
  ]
}
`


// ==================================================
// FLOW DESCRIPTION PROMPT
// ==================================================

const FLOW_PROMPT = `
You trace an end-to-end application flow.

You will receive:

1. An entry file, such as page.tsx, route.ts,
   or layout.tsx.

2. Functional summaries of files connected
   to that entry file.

Explain how those files work together in order.

Use only the supplied summaries.
Do not invent missing behavior.
Mention the file involved in each step.

Return JSON exactly in this structure:

{
  "title": "short flow title",

  "overview":
    "2-3 sentence overview of the flow",

  "steps": [
    {
      "step": "what happens in this step",
      "file": "path of the involved file"
    }
  ],

  "data_sources": [
    "API, store, service or other source used"
  ],

  "unknowns": [
    "behavior not covered by the available summaries"
  ]
}
`


// ==================================================
// FIND UNIQUE SOURCE FILES
// ==================================================

const codeFiles = [
  ...new Set(
    graph.nodes

      .filter(node =>
        node.file_type === 'code' &&

        /^src\/.+\.tsx?$/.test(
          node.source_file ?? ''
        )
      )

      .map(node =>
        node.source_file
      )
  )
]

  .filter(file =>
    !file.endsWith('.d.ts') &&

    !file.endsWith('.css.ts') &&

    file.includes(filter) &&

    (!manifestFiles || manifestFiles.has(file))
  )

  .sort()


// ==================================================
// ENRICH INDIVIDUAL FILES
// ==================================================

async function enrichFiles() {
  const todo = []


  // Find files that are new or changed.

  for (const file of codeFiles) {
    const absolutePath =
      join(root, file)

    if (!existsSync(absolutePath)) {
      continue
    }

    const content =
      readFileSync(
        absolutePath,
        'utf8'
      )

    const currentHash =
      sha(content)


    // Skip the file if it has already
    // been described and has not changed.

    if (
      !force &&
      store.files[file]?.hash ===
      currentHash
    ) {
      continue
    }


    todo.push({
      file,
      content,
      hash: currentHash
    })


    if (todo.length >= limit) {
      break
    }
  }


  console.log(
    `${codeFiles.length} candidate files.`
  )

  console.log(
    `${todo.length} files require ` +
    `LLM summaries.`
  )


  if (dryRun) {
    return
  }


  let done = 0
  let failed = 0

  const queue = [...todo]


  const worker = async () => {
    while (queue.length > 0) {
      const item = queue.shift()

      if (!item) {
        continue
      }

      const {
        file,
        content,
        hash
      } = item


      console.log(
        `Processing file: ${file}`
      )


      try {
        const result = await chat(
          FILE_PROMPT,

          `File: ${file}\n\n` +
          content.slice(
            0,
            MAX_CHARS
          ),

          'file'
        )


        store.files[file] = {
          hash,

          truncated:
            content.length >
            MAX_CHARS,

          ...result
        }

      } catch (error) {
        failed++

        tokenStats.failures++

        tokenStats
          .file_summary_failures++


        console.error(
          `FILE FAILED ${file}: ` +
          error.message
        )
      }


      done++


      if (done % 10 === 0) {
        saveSemantic()
        saveTokenStats()

        console.log(
          `${done}/${todo.length} ` +
          `files processed`
        )
      }
    }
  }


  const workerCount =
    Math.min(
      concurrency,
      Math.max(
        todo.length,
        1
      )
    )


  await Promise.all(
    Array.from(
      {
        length: workerCount
      },
      () => worker()
    )
  )


  saveSemantic()
  saveTokenStats()


  console.log('')
  console.log(
    'File enrichment complete.'
  )

  console.log(
    `File summaries successful: ` +
    `${done - failed}`
  )

  console.log(
    `File summaries failed: ${failed}`
  )
}


// ==================================================
// BUILD FILE-TO-FILE DEPENDENCIES
// ==================================================

function fileDependencies() {
  const nodesById = new Map(
    graph.nodes.map(node =>
      [
        node.id,
        node
      ]
    )
  )


  const dependencies =
    new Map()


  for (const link of graph.links) {
    // For the ts-morph graph, IMPORTS gives us
    // the most reliable file-to-file relationship.

    if (link.relation !== 'IMPORTS') {
      continue
    }


    const sourceNode =
      nodesById.get(link.source)

    const targetNode =
      nodesById.get(link.target)


    const sourceFile =
      sourceNode?.source_file

    const targetFile =
      targetNode?.source_file


    if (!sourceFile || !targetFile) {
      continue
    }


    if (sourceFile === targetFile) {
      continue
    }


    if (!dependencies.has(sourceFile)) {
      dependencies.set(
        sourceFile,
        new Set()
      )
    }


    dependencies
      .get(sourceFile)
      .add(targetFile)
  }


  return dependencies
}


// ==================================================
// COMPOSE END-TO-END FLOWS
// ==================================================

async function composeFlows() {
  const dependencies =
    fileDependencies()


  // The entry file must already have
  // a functional summary.

  const entryFiles =
    codeFiles.filter(file =>
      /\/(page|route|layout)\.tsx?$/
        .test(file) &&

      store.files[file]
    )


  console.log('')
  console.log(
    `${entryFiles.length} flow entry ` +
    `files are available.`
  )


  let checked = 0
  let built = 0
  let failed = 0
  let skipped = 0


  for (
    const entryFile of
    entryFiles.slice(0, limit)
  ) {
    checked++


    // Keep track of all files found
    // from this entry point.

    const seen =
      new Set([entryFile])

    let currentLevel =
      [entryFile]


    // Search connected files up to
    // three levels deep.

    for (
      let depth = 0;

      depth < MAX_FLOW_DEPTH &&
      seen.size < MAX_FLOW_FILES;

      depth++
    ) {
      const nextLevel = []


      for (
        const currentFile of
        currentLevel
      ) {
        const connectedFiles =
          dependencies.get(
            currentFile
          ) ?? []


        for (
          const connectedFile of
          connectedFiles
        ) {
          if (
            seen.has(connectedFile)
          ) {
            continue
          }


          // A functional flow should only
          // include files for which a summary
          // is already available.

          if (
            !store.files[connectedFile]
          ) {
            continue
          }


          if (
            seen.size >=
            MAX_FLOW_FILES
          ) {
            break
          }


          seen.add(connectedFile)

          nextLevel.push(
            connectedFile
          )
        }
      }


      currentLevel = nextLevel


      if (
        currentLevel.length === 0
      ) {
        break
      }
    }


    // Prepare only the existing summaries.
    // Raw source code is not sent again.

    const members =
      [...seen].map(file => ({
        file,

        summary:
          store.files[file]
            ?.summary ?? '',

        business_function:
          store.files[file]
            ?.business_function ?? '',

        outputs_and_side_effects:
          store.files[file]
            ?.outputs_and_side_effects
            ?? []
      }))


    const inputHash =
      sha(
        JSON.stringify(members)
      )


    // Skip the flow if its input summaries
    // have not changed.

    if (
      store.flows[entryFile]
        ?.inputHash === inputHash
    ) {
      skipped++

      continue
    }


    if (dryRun) {
      console.log(
        `Flow requires generation: ` +
        `${entryFile} ` +
        `(${members.length} files)`
      )

      built++

      continue
    }


    console.log(
      `Processing flow: ${entryFile} ` +
      `(${members.length} files)`
    )


    try {
      const flow = await chat(
        FLOW_PROMPT,

        `Entry file: ${entryFile}\n\n` +
        JSON.stringify(
          members,
          null,
          2
        ),

        'flow'
      )


      store.flows[entryFile] = {
        inputHash,

        files: [...seen],

        ...flow
      }


      built++


      saveSemantic()
      saveTokenStats()

    } catch (error) {
      failed++

      tokenStats.failures++

      tokenStats.flow_failures++


      console.error(
        `FLOW FAILED ${entryFile}: ` +
        error.message
      )
    }
  }


  if (!dryRun) {
    saveSemantic()
    saveTokenStats()
  }


  console.log('')
  console.log(
    'Flow composition complete.'
  )

  console.log(
    `Flow entries checked: ${checked}`
  )

  console.log(
    `Flows built: ${built}`
  )

  console.log(
    `Flows skipped as unchanged: ` +
    `${skipped}`
  )

  console.log(
    `Flows failed: ${failed}`
  )
}


// ==================================================
// FINAL REPORT
// ==================================================

function printFinalReport() {
  console.log('')
  console.log('Token usage for this run')
  console.log('------------------------')

  console.log(
    `All requests: ` +
    `${tokenStats.requests}`
  )

  console.log(
    `File-summary requests: ` +
    `${tokenStats.file_summary_requests}`
  )

  console.log(
    `Flow requests: ` +
    `${tokenStats.flow_requests}`
  )

  console.log('')

  console.log(
    `File prompt tokens: ` +
    `${tokenStats.file_summary_prompt_tokens}`
  )

  console.log(
    `File completion tokens: ` +
    `${tokenStats.file_summary_completion_tokens}`
  )

  console.log(
    `File total tokens: ` +
    `${tokenStats.file_summary_total_tokens}`
  )

  console.log('')

  console.log(
    `Flow prompt tokens: ` +
    `${tokenStats.flow_prompt_tokens}`
  )

  console.log(
    `Flow completion tokens: ` +
    `${tokenStats.flow_completion_tokens}`
  )

  console.log(
    `Flow total tokens: ` +
    `${tokenStats.flow_total_tokens}`
  )

  console.log('')

  console.log(
    `Overall prompt tokens: ` +
    `${tokenStats.prompt_tokens}`
  )

  console.log(
    `Overall completion tokens: ` +
    `${tokenStats.completion_tokens}`
  )

  console.log(
    `Overall total tokens: ` +
    `${tokenStats.total_tokens}`
  )

  console.log(
    `Failures: ` +
    `${tokenStats.failures}`
  )
}


// ==================================================
// RUN
// ==================================================

await enrichFiles()

if (buildFlows) {
  await composeFlows()
}

if (!dryRun) {
  saveSemantic()
  saveTokenStats()
}

printFinalReport()