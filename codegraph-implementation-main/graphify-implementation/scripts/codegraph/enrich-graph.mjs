#!/usr/bin/env node

// Adds LLM-written behavior summaries and end-to-end flows
// on top of graphify-out/graph.json.
//
// Config:
// scripts/codegraph/.env.codegraph
//
// Usage:
// node scripts/codegraph/enrich-graph.mjs
// node scripts/codegraph/enrich-graph.mjs --limit=5
// node scripts/codegraph/enrich-graph.mjs --flows
// node scripts/codegraph/enrich-graph.mjs --flows --limit=5
// node scripts/codegraph/enrich-graph.mjs --dry-run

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
  'graphify-out',
  'graph.json'
)

const outPath = join(
  root,
  'graphify-out',
  'semantic.json'
)

const tokenPath = join(
  root,
  'graphify-out',
  'token-usage.json'
)

const localEnvPath = join(
  root,
  'scripts',
  'codegraph',
  '.env.codegraph'
)
const sharedEnvPath = resolve(root, '..', '.env.codegraph')
const envPath = process.env.CODEGRAPH_ENV_PATH
  ? resolve(process.env.CODEGRAPH_ENV_PATH)
  : existsSync(sharedEnvPath) ? sharedEnvPath : localEnvPath


// ==================================================
// LOAD ENVIRONMENT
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

const limit =
  Number(flags.limit ?? Infinity)

const concurrency =
  Number(flags.concurrency ?? 4)

const filter =
  typeof flags.filter === 'string'
    ? flags.filter
    : ''

const manifestFiles =
  typeof flags.manifest === 'string'
    ? new Set(JSON.parse(readFileSync(resolve(flags.manifest), 'utf8')).files)
    : null

const dryRun =
  Boolean(flags['dry-run'])

const force =
  Boolean(flags.force)

const MAX_CHARS = 24000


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
    'Fill in scripts/codegraph/.env.codegraph ' +
    '(endpoint, deployment, api key) first.'
  )

  process.exit(1)
}


if (!existsSync(graphPath)) {
  console.error(
    'graph.json not found. ' +
    'Run scripts/codegraph/build-codegraph.ps1 first.'
  )

  process.exit(1)
}


// ==================================================
// LOAD GRAPH
// ==================================================

const graph =
  JSON.parse(
    readFileSync(
      graphPath,
      'utf8'
    )
  )


// ==================================================
// LOAD EXISTING SEMANTIC DATA
// ==================================================

const store =
  existsSync(outPath)

    ? JSON.parse(
        readFileSync(
          outPath,
          'utf8'
        )
      )

    : {
        schema_version: 1,
        files: {},
        flows: {}
      }


store.files ??= {}
store.flows ??= {}


// ==================================================
// TOKEN STATISTICS
// ==================================================

const tokenStats = {

  approach:
    'graphify-with-llm',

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
// HASH
// ==================================================

const sha = text =>
  createHash('sha1')
    .update(text)
    .digest('hex')


// ==================================================
// SAVE SEMANTIC DATA
// ==================================================

const save = () => {

  writeFileSync(
    outPath,
    JSON.stringify(
      store,
      null,
      2
    ),
    'utf8'
  )
}


// ==================================================
// SAVE TOKEN STATISTICS
// ==================================================

const saveTokenStats = () => {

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
// AZURE OPENAI
// ==================================================

async function chat(
  system,
  user,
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

    const res =
      await fetch(
        url,
        {

          method: 'POST',

          headers: {

            'Content-Type':
              'application/json',

            'api-key':
              apiKey
          },

          body:
            JSON.stringify({

              messages: [

                {
                  role: 'system',
                  content: system
                },

                {
                  role: 'user',
                  content: user
                }

              ],

              response_format: {
                type: 'json_object'
              },

              temperature: 0.1
            })
        }
      )


    // --------------------------------------------
    // RETRY TEMPORARY ERRORS
    // --------------------------------------------

    if (
      res.status === 429 ||
      res.status >= 500
    ) {

      const wait =
        Number(
          res.headers.get(
            'retry-after'
          )
        ) * 1000
        ||
        2000 * attempt


      console.log(
        `Azure returned ${res.status}. ` +
        `Retrying after ${wait} ms...`
      )


      await new Promise(resolvePromise =>
        setTimeout(
          resolvePromise,
          wait
        )
      )

      continue
    }


    // --------------------------------------------
    // NON-RETRYABLE ERROR
    // --------------------------------------------

    if (!res.ok) {

      const responseText =
        await res.text()

      throw new Error(
        `Azure OpenAI ${res.status}: ` +
        responseText.slice(0, 300)
      )
    }


    const data =
      await res.json()


    // --------------------------------------------
    // TOKEN USAGE
    // --------------------------------------------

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


    // --------------------------------------------
    // FILE TOKEN USAGE
    // --------------------------------------------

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


    // --------------------------------------------
    // FLOW TOKEN USAGE
    // --------------------------------------------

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
    'Azure OpenAI: retries exhausted'
  )
}


// ==================================================
// FILE PROMPT
// ==================================================

const FILE_PROMPT =

  'You document a Next.js/TypeScript flight-booking UI for engineers. ' +

  'Describe what the file DOES at runtime, ' +

  'in plain language, using only the code given. ' +

  'Do not guess about code you cannot see. ' +

  'Reply as JSON: ' +

  '{"summary": "1-2 sentences", ' +

  '"business_function": ' +
  '"the user/business capability it supports", ' +

  '"responsibilities": ["..."], ' +

  '"inputs": ' +
  '["props, params, or requests it receives"], ' +

  '"outputs_and_side_effects": ' +
  '["renders, API calls, store updates, navigation"], ' +

  '"key_symbols": ' +
  '[{"name": "...", "does": "..."}]}'


// ==================================================
// FLOW PROMPT
// ==================================================

const FLOW_PROMPT =

  'You trace end-to-end application flows. ' +

  'Given an entry file (page, route or layout) ' +

  'and summaries of the files it depends on, ' +

  'explain the flow in order. ' +

  'Use only the summaries given and name ' +
  'the files involved. ' +

  'Reply as JSON: ' +

  '{"title": "...", ' +

  '"overview": "2-3 sentences", ' +

  '"steps": ' +
  '[{"step": "...", "file": "path"}], ' +

  '"data_sources": ' +
  '["APIs, stores or services touched"], ' +

  '"unknowns": ' +
  '["anything the summaries do not cover"]}'


// ==================================================
// FIND SOURCE FILES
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


  for (const file of codeFiles) {

    const abs =
      join(
        root,
        file
      )


    if (!existsSync(abs)) {
      continue
    }


    const content =
      readFileSync(
        abs,
        'utf8'
      )


    if (
      !force &&
      store.files[file]?.hash ===
      sha(content)
    ) {
      continue
    }


    todo.push({
      file,
      content
    })


    if (
      todo.length >= limit
    ) {
      break
    }
  }


  console.log(
    `${codeFiles.length} candidate files, ` +
    `${todo.length} need summaries.`
  )


  if (dryRun) {
    return
  }


  let done = 0
  let failed = 0


  const queue =
    [...todo]


  const worker =
    async () => {

      while (
        queue.length
      ) {

        const item =
          queue.shift()


        if (!item) {
          continue
        }


        const {
          file,
          content
        } = item


        console.log(
          `Processing file: ${file}`
        )


        try {

          const result =
            await chat(

              FILE_PROMPT,

              `File: ${file}\n\n` +
              content.slice(
                0,
                MAX_CHARS
              ),

              'file'
            )


          store.files[file] = {

            hash:
              sha(content),

            truncated:
              content.length >
              MAX_CHARS,

            ...result
          }


        } catch (err) {

          failed++

          tokenStats.failures++

          tokenStats
            .file_summary_failures++


          console.error(
            `FAILED ${file}: ` +
            err.message
          )
        }


        done++


        if (
          done % 10 === 0
        ) {

          save()

          saveTokenStats()


          console.log(
            `  ${done}/${todo.length}`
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


  save()

  saveTokenStats()


  console.log(
    `Summaries done: ` +
    `${done - failed} ok, ` +
    `${failed} failed.`
  )
}


// ==================================================
// FILE DEPENDENCIES
// ==================================================

function fileDependencies() {

  const byId =
    new Map(

      graph.nodes.map(node =>
        [
          node.id,
          node
        ]
      )
    )


  const adj =
    new Map()


  for (
    const link of graph.links
  ) {

    const sourceFile =
      byId.get(
        link.source
      )?.source_file


    const targetFile =
      byId.get(
        link.target
      )?.source_file


    if (
      !sourceFile ||
      !targetFile ||
      sourceFile === targetFile
    ) {
      continue
    }


    if (
      !adj.has(
        sourceFile
      )
    ) {

      adj.set(
        sourceFile,
        new Set()
      )
    }


    adj
      .get(sourceFile)
      .add(targetFile)
  }


  return adj
}


// ==================================================
// COMPOSE FLOWS
// ==================================================

async function composeFlows() {

  const adj =
    fileDependencies()


  const entries =
    codeFiles.filter(file =>

      /\/(page|route|layout)\.tsx?$/
        .test(file)

      &&

      store.files[file]
    )


  let made = 0
  let failed = 0
  let skipped = 0


  console.log(
    `${entries.length} flow entry ` +
    `files are available.`
  )


  for (
    const entry of
    entries.slice(
      0,
      limit
    )
  ) {

    const seen =
      new Set([
        entry
      ])


    let frontier =
      [entry]


    for (
      let depth = 0;

      depth < 3 &&
      seen.size < 25;

      depth++
    ) {

      const next = []


      for (
        const file of frontier
      ) {

        for (
          const dependency of
          adj.get(file) ?? []
        ) {

          if (
            !seen.has(dependency) &&

            store.files[dependency] &&

            seen.size < 25
          ) {

            seen.add(
              dependency
            )


            next.push(
              dependency
            )
          }
        }
      }


      frontier =
        next


      if (
        frontier.length === 0
      ) {
        break
      }
    }


    const members =

      [...seen].map(file => ({

        file,

        summary:
          store.files[file]
            .summary,

        outputs:
          store.files[file]
            .outputs_and_side_effects
      }))


    const inputHash =
      sha(
        JSON.stringify(
          members
        )
      )


    if (
      store.flows[entry]
        ?.inputHash ===
      inputHash
    ) {

      skipped++

      continue
    }


    if (dryRun) {

      console.log(
        `Flow requires generation: ` +
        `${entry} ` +
        `(${members.length} files)`
      )

      made++

      continue
    }


    console.log(
      `Processing flow: ` +
      `${entry} ` +
      `(${members.length} files)`
    )


    try {

      const flow =
        await chat(

          FLOW_PROMPT,

          `Entry: ${entry}\n\n` +
          JSON.stringify(
            members,
            null,
            1
          ),

          'flow'
        )


      store.flows[entry] = {

        inputHash,

        files:
          [...seen],

        ...flow
      }


      made++


      save()

      saveTokenStats()


    } catch (err) {

      failed++

      tokenStats.failures++

      tokenStats
        .flow_failures++


      console.error(
        `FLOW FAILED ${entry}: ` +
        err.message
      )
    }
  }


  if (!dryRun) {

    save()

    saveTokenStats()
  }


  console.log(
    `Flows ${dryRun ? 'to build' : 'built'}: ` +
    `${made}.`
  )

  console.log(
    `Flows skipped as unchanged: ` +
    `${skipped}.`
  )

  console.log(
    `Flows failed: ${failed}.`
  )
}


// ==================================================
// TOKEN REPORT
// ==================================================

function printTokenReport() {

  console.log('')
  console.log(
    'Token usage for this run'
  )

  console.log(
    '------------------------'
  )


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


if (flags.flows) {

  await composeFlows()
}


if (!dryRun) {

  save()

  saveTokenStats()
}


printTokenReport()