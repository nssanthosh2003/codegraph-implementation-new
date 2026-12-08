#!/usr/bin/env node

// Context-based semantic enrichment (CodeGraphContext approach).
//
// Reads TypeScript/TSX source files and augments the LLM prompt with
// relevant static architectural context from .github/context/*.context.md
// without using any database.
//
// Output:
//   context-out/semantic.json
//   context-out/token-usage.json
//
// Usage:
//   node scripts/context-enrich/context-enrich.mjs
//   node scripts/context-enrich/context-enrich.mjs --limit=5
//   node scripts/context-enrich/context-enrich.mjs --filter=Refund
//   node scripts/context-enrich/context-enrich.mjs --dry-run

import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// ==================================================
// PATHS
// ==================================================

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const srcDir = join(root, 'src')
const contextDir = join(root, '.github', 'context')
const outDir = join(root, 'context-out')
const semanticPath = join(outDir, 'semantic.json')
const tokenPath = join(outDir, 'token-usage.json')
const localEnvPath = join(root, 'scripts', 'context-enrich', '.env.context')
const sharedEnvPath = resolve(root, '..', '..', '.env.codegraph')
const envPath = process.env.CODEGRAPH_ENV_PATH
  ? resolve(process.env.CODEGRAPH_ENV_PATH)
  : existsSync(sharedEnvPath) ? sharedEnvPath : localEnvPath

mkdirSync(outDir, { recursive: true })

// ==================================================
// ENVIRONMENT & FLAGS
// ==================================================

if (existsSync(envPath)) {
  process.loadEnvFile(envPath)
}

const flags = Object.fromEntries(
  process.argv
    .slice(2)
    .filter(arg => arg.startsWith('--'))
    .map(arg => {
      const [key, value] = arg.slice(2).split('=')
      return [key, value ?? true]
    })
)

const limit = Number(flags.limit ?? Infinity)
const filter = typeof flags.filter === 'string' ? flags.filter : ''
const manifestFiles = typeof flags.manifest === 'string'
  ? new Set(JSON.parse(readFileSync(resolve(flags.manifest), 'utf8')).files)
  : null
const dryRun = Boolean(flags['dry-run'])
const MAX_CHARS = 24000

const endpoint = process.env.AZURE_OPENAI_ENDPOINT?.replace(/\/+$/, '')
const apiKey = process.env.AZURE_OPENAI_API_KEY
const deployment = process.env.AZURE_OPENAI_DEPLOYMENT
const apiVersion = process.env.AZURE_OPENAI_API_VERSION ?? '2024-10-21'

if (!dryRun && !(endpoint && apiKey && deployment)) {
  console.error(
    'Azure OpenAI configuration missing in scripts/context-enrich/.env.context.\n' +
    'Run with --dry-run to inspect files and context mapping without API calls.'
  )
  process.exit(1)
}

// ==================================================
// CONTEXT MAPPING
// ==================================================

function loadContextFile(relPath) {
  const full = join(contextDir, relPath)
  return existsSync(full) ? readFileSync(full, 'utf8') : ''
}

function getContextForFile(relFile) {
  const selected = ['codebase-overview.context.md']
  const lower = relFile.toLowerCase()

  if (lower.includes('admin-panel') || lower.includes('admin-console')) {
    selected.push('components/admin-console.context.md')
  }
  if (lower.includes('prime-booking') || lower.includes('primebooking') || lower.includes('refund')) {
    selected.push('components/prime-booking.context.md')
  }
  if (lower.includes('common') || lower.includes('component')) {
    selected.push('components/common-components.context.md')
  }
  if (lower.includes('api/') || lower.includes('service')) {
    selected.push('services/services.context.md')
  }
  if (lower.includes('store') || lower.includes('page.tsx')) {
    selected.push('stores/global-store.context.md')
  }

  const unique = [...new Set(selected)]
  const text = unique
    .map(p => {
      const content = loadContextFile(p)
      return content ? `--- Context: ${p} ---\n${content}` : ''
    })
    .filter(Boolean)
    .join('\n\n')

  return { files: unique, text }
}

// ==================================================
// PROMPT & LLM CALL
// ==================================================

const FILE_PROMPT =
  'You document a Next.js/TypeScript flight-booking UI for engineers. ' +
  'Use the provided architectural context and source code to describe what the file DOES at runtime, ' +
  'in plain language. Do not guess about code you cannot see. ' +
  'Reply as JSON: ' +
  '{"summary": "1-2 sentences", ' +
  '"business_function": "the user/business capability it supports", ' +
  '"responsibilities": ["..."], ' +
  '"inputs": ["props, params, or requests it receives"], ' +
  '"outputs_and_side_effects": ["renders, API calls, store updates, navigation"], ' +
  '"key_symbols": [{"name": "...", "does": "..."}]}'

const sha = text => createHash('sha1').update(text).digest('hex')

const tokenStats = {
  approach: 'codegraphcontext-with-llm',
  started_at: new Date().toISOString(),
  completed_at: null,
  duration_ms: 0,
  requests: 0,
  prompt_tokens: 0,
  completion_tokens: 0,
  total_tokens: 0,
  files_processed: 0,
  files_skipped_unchanged: 0,
  files_failed: 0
}

async function chat(system, user) {
  const url = `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'api-key': apiKey },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1
    })
  })

  if (!res.ok) {
    throw new Error(`Azure OpenAI error ${res.status}: ${await res.text()}`)
  }

  const data = await res.json()
  tokenStats.requests++
  tokenStats.prompt_tokens += data.usage?.prompt_tokens ?? 0
  tokenStats.completion_tokens += data.usage?.completion_tokens ?? 0
  tokenStats.total_tokens += data.usage?.total_tokens ?? 0

  return JSON.parse(data.choices[0].message.content)
}

// ==================================================
// FILE DISCOVERY & EXECUTION
// ==================================================

function walk(dir, list = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      walk(full, list)
    } else if (['.ts', '.tsx'].includes(extname(entry)) && !entry.endsWith('.d.ts') && !entry.endsWith('.css.ts')) {
      list.push(relative(root, full).replaceAll('\\', '/'))
    }
  }
  return list
}

const store = existsSync(semanticPath)
  ? JSON.parse(readFileSync(semanticPath, 'utf8'))
  : { schema_version: 1, approach: 'codegraphcontext-with-llm', files: {} }

const candidates = walk(srcDir)
  .filter(f => !filter || f.includes(filter))
  .filter(f => !manifestFiles || manifestFiles.has(f))
  .sort()
  .slice(0, limit)

console.log(`Found ${candidates.length} candidate file(s)${dryRun ? ' (dry-run)' : ''}.`)

const t0 = Date.now()

for (const file of candidates) {
  const content = readFileSync(join(root, file), 'utf8')
  const hash = sha(content)

  if (store.files[file]?.hash === hash) {
    tokenStats.files_skipped_unchanged++
    continue
  }

  const ctx = getContextForFile(file)
  if (dryRun) {
    console.log(`[dry-run] ${file} -> context: ${ctx.files.join(', ')}`)
    continue
  }

  console.log(`Processing file: ${file} (context: ${ctx.files.length} file(s))`)
  try {
    const userInput = `${ctx.text}\n\nFile: ${file}\n\n${content.slice(0, MAX_CHARS)}`
    const result = await chat(FILE_PROMPT, userInput)
    store.files[file] = {
      hash,
      truncated: content.length > MAX_CHARS,
      context_files: ctx.files,
      ...result
    }
    tokenStats.files_processed++
  } catch (err) {
    console.error(`Failed ${file}: ${err.message}`)
    tokenStats.files_failed++
  }
}

tokenStats.completed_at = new Date().toISOString()
tokenStats.duration_ms = Date.now() - t0

if (!dryRun) {
  writeFileSync(semanticPath, JSON.stringify(store, null, 2), 'utf8')
  writeFileSync(tokenPath, JSON.stringify(tokenStats, null, 2), 'utf8')
  console.log(`Done. Total tokens: ${tokenStats.total_tokens}`)
}
