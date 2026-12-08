#!/usr/bin/env node

// Direct-code semantic enrichment.
//
// Reads TypeScript/TSX source files directly and sends them
// to Azure OpenAI without Graphify.
//
// Output:
// direct-code-out/semantic.json
// direct-code-out/token-usage.json
//
// Usage:
// node scripts/direct-code/direct-enrich.mjs
// node scripts/direct-code/direct-enrich.mjs --limit=5
// node scripts/direct-code/direct-enrich.mjs --filter=checkout
// node scripts/direct-code/direct-enrich.mjs --dry-run

import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync
} from 'node:fs'

import {
  dirname,
  extname,
  join,
  relative,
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

const srcPath = join(
  root,
  'src'
)

const outDir = join(
  root,
  'direct-code-out'
)

const semanticPath = join(
  outDir,
  'semantic.json'
)

const tokenPath = join(
  outDir,
  'token-usage.json'
)

const localEnvPath = join(
  root,
  'scripts',
  'direct-code',
  '.env.direct'
)
const sharedEnvPath = resolve(root, '..', '..', '.env.codegraph')
const envPath = process.env.CODEGRAPH_ENV_PATH
  ? resolve(process.env.CODEGRAPH_ENV_PATH)
  : existsSync(sharedEnvPath) ? sharedEnvPath : localEnvPath

mkdirSync(outDir, {
  recursive: true
})


// ==================================================
// ENVIRONMENT
// ==================================================

if (existsSync(envPath)) {
  process.loadEnvFile(envPath)
}


// ==================================================
// FLAGS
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
// AZURE OPENAI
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


if (
  !dryRun &&
  !(endpoint && apiKey && deployment)
) {
  console.error(
    'Azure OpenAI configuration missing in ' +
    'scripts/direct-code/.env.direct'
  )

  process.exit(1)
}


// ==================================================
// EXISTING SEMANTIC DATA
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
        approach: 'direct-code-with-llm',
        files: {}
      }

store.files ??= {}


// ==================================================
// TOKEN STATS
// ==================================================

const startedAt = Date.now()

const tokenStats = {

  approach:
    'direct-code-with-llm',

  started_at:
    new Date().toISOString(),

  completed_at: null,

  duration_ms: 0,

  requests: 0,

  prompt_tokens: 0,

  completion_tokens: 0,

  total_tokens: 0,

  input_characters: 0,

  files_processed: 0,

  files_skipped_unchanged: 0,

  files_failed: 0
}


// ==================================================
// HASH
// ==================================================

const sha = text =>
  createHash('sha1')
    .update(text)
    .digest('hex')


// ==================================================
// SAVE
// ==================================================

function save() {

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

  tokenStats.duration_ms =
    Date.now() - startedAt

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
// PROMPT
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
// AZURE OPENAI CALL
// ==================================================

async function chat(
  system,
  user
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


    // Retry temporary Azure errors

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


    // Actual tokens reported by Azure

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

    tokenStats.input_characters +=
      system.length + user.length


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
// FIND SOURCE FILES DIRECTLY
// ==================================================

function findCodeFiles(directory) {

  const results = []

  for (
    const item of
    readdirSync(directory)
  ) {

    const absolute =
      join(
        directory,
        item
      )

    const stats =
      statSync(absolute)


    if (stats.isDirectory()) {

      results.push(
        ...findCodeFiles(
          absolute
        )
      )

      continue
    }


    const extension =
      extname(item)


    if (
      extension !== '.ts' &&
      extension !== '.tsx'
    ) {
      continue
    }


    if (
      item.endsWith('.d.ts') ||
      item.endsWith('.css.ts')
    ) {
      continue
    }


    const relativePath =
      relative(
        root,
        absolute
      ).replace(/\\/g, '/')


    if (
      filter &&
      !relativePath.includes(filter)
    ) {
      continue
    }

    if (manifestFiles && !manifestFiles.has(relativePath)) {
      continue
    }


    results.push(
      relativePath
    )
  }


  return results.sort()
}


// ==================================================
// ENRICH FILES DIRECTLY
// ==================================================

async function enrichFiles() {

  if (!existsSync(srcPath)) {

    console.error(
      `src folder not found: ${srcPath}`
    )

    process.exit(1)
  }


  const codeFiles =
    findCodeFiles(srcPath)


  const todo = []


  for (
    const file of
    codeFiles
  ) {

    const absolute =
      join(
        root,
        file
      )


    const content =
      readFileSync(
        absolute,
        'utf8'
      )


    const currentHash =
      sha(content)


    // Same incremental hashing idea as Graphify approach

    if (
      !force &&
      store.files[file]?.hash ===
      currentHash
    ) {

      tokenStats
        .files_skipped_unchanged++

      continue
    }


    todo.push({
      file,
      content,
      hash: currentHash
    })


    if (
      todo.length >= limit
    ) {
      break
    }
  }


  console.log(
    `${codeFiles.length} candidate files`
  )

  console.log(
    `${todo.length} files need processing`
  )

  console.log(
    `${tokenStats.files_skipped_unchanged} ` +
    `files skipped as unchanged`
  )


  if (dryRun) {

    console.log(
      'Dry run: no Azure OpenAI requests made.'
    )

    return
  }


  for (
    const item of
    todo
  ) {

    const {
      file,
      content,
      hash
    } = item


    console.log(
      `Processing file: ${file}`
    )


    try {

      const userInput =
        `File: ${file}\n\n` +
        content.slice(
          0,
          MAX_CHARS
        )


      const result =
        await chat(
          FILE_PROMPT,
          userInput
        )


      store.files[file] = {

        hash,

        truncated:
          content.length >
          MAX_CHARS,

        ...result
      }


      tokenStats.files_processed++


      save()

      saveTokenStats()


    } catch (err) {

      tokenStats.files_failed++

      console.error(
        `FAILED ${file}: ` +
        err.message
      )

      saveTokenStats()
    }
  }
}


// ==================================================
// REPORT
// ==================================================

function printReport() {

  console.log('')

  console.log(
    'Direct-code token usage'
  )

  console.log(
    '-----------------------'
  )

  console.log(
    `Requests: ` +
    `${tokenStats.requests}`
  )

  console.log(
    `Files processed: ` +
    `${tokenStats.files_processed}`
  )

  console.log(
    `Files skipped unchanged: ` +
    `${tokenStats.files_skipped_unchanged}`
  )

  console.log(
    `Prompt tokens: ` +
    `${tokenStats.prompt_tokens}`
  )

  console.log(
    `Completion tokens: ` +
    `${tokenStats.completion_tokens}`
  )

  console.log(
    `Total tokens: ` +
    `${tokenStats.total_tokens}`
  )

  console.log(
    `Input characters: ` +
    `${tokenStats.input_characters}`
  )

  console.log(
    `Failures: ` +
    `${tokenStats.files_failed}`
  )

  console.log(
    `Duration: ` +
    `${tokenStats.duration_ms} ms`
  )
}


// ==================================================
// RUN
// ==================================================

await enrichFiles()

if (!dryRun) {
  save()
}

saveTokenStats()

printReport()