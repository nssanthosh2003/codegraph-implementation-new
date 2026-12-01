#!/usr/bin/env node
// Local, dependency-free query tool over graphify-out/graph.json.
// Usage:
//   node scripts/codegraph/query-graph.mjs find <text>
//   node scripts/codegraph/query-graph.mjs explain <label-or-id> [--lines=40]
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const graphPath = join(root, 'graphify-out', 'graph.json')

if (!existsSync(graphPath)) {
  console.error(`graph.json not found at ${graphPath}. Run scripts/codegraph/build-codegraph.ps1 first.`)
  process.exit(1)
}

const [command, ...rest] = process.argv.slice(2)
const flags = Object.fromEntries(rest.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')))
const query = rest.filter(a => !a.startsWith('--')).join(' ').trim()
const maxLines = Number(flags.lines ?? 40)

const graph = JSON.parse(readFileSync(graphPath, 'utf8'))
const semanticPath = join(root, 'graphify-out', 'semantic.json')
const semantic = existsSync(semanticPath) ? JSON.parse(readFileSync(semanticPath, 'utf8')) : { files: {}, flows: {} }
const byId = new Map(graph.nodes.map(n => [n.id, n]))
const outgoing = new Map()
const incoming = new Map()
for (const link of graph.links) {
  if (!outgoing.has(link.source)) outgoing.set(link.source, [])
  if (!incoming.has(link.target)) incoming.set(link.target, [])
  outgoing.get(link.source).push(link)
  incoming.get(link.target).push(link)
}

const where = n => (n.source_file ? `${n.source_file}:${(n.source_location ?? '').replace(/^L/, '')}` : '(external)')

function findNodes(text) {
  const q = text.toLowerCase()
  const exact = graph.nodes.filter(n => n.id === text || (n.norm_label ?? n.label.toLowerCase()) === q)
  if (exact.length) return exact
  return graph.nodes.filter(n => n.label.toLowerCase().includes(q) || (n.source_file ?? '').toLowerCase().includes(q))
}

function snippet(node) {
  if (!node.source_file || node.file_type !== 'code') return null
  const file = join(root, node.source_file)
  if (!existsSync(file)) return null
  const start = Number(/\d+/.exec(node.source_location ?? '')?.[0] ?? 1)
  const lines = readFileSync(file, 'utf8').split(/\r?\n/)
  return lines
    .slice(start - 1, start - 1 + maxLines)
    .map((l, i) => `${String(start + i).padStart(5)}  ${l}`)
    .join('\n')
}

function printLinks(title, links, pick) {
  if (!links?.length) return
  const grouped = new Map()
  for (const l of links) {
    const other = byId.get(pick(l))
    if (!other) continue
    if (!grouped.has(l.relation)) grouped.set(l.relation, new Set())
    grouped.get(l.relation).add(`${other.label}  [${where(other)}]`)
  }
  console.log(`\n${title}`)
  for (const [relation, items] of grouped) {
    console.log(`  ${relation} (${items.size})`)
    for (const item of [...items].slice(0, 15)) console.log(`    - ${item}`)
    if (items.size > 15) console.log(`    ... ${items.size - 15} more`)
  }
}

if (command === 'find' && query) {
  const hits = findNodes(query)
  console.log(`${hits.length} match(es) for "${query}"`)
  for (const n of hits.slice(0, 25)) console.log(`- ${n.label}  [${where(n)}]  (${n.file_type})  id=${n.id}`)
  if (hits.length > 25) console.log(`... ${hits.length - 25} more, refine the query`)
} else if (command === 'explain' && query) {
  const hits = findNodes(query)
  if (!hits.length) {
    console.log(`No node found for "${query}". Try: find ${query}`)
    process.exit(0)
  }
  if (hits.length > 1) {
    console.log(`${hits.length} matches; showing the first. Use an exact id to pick another:`)
    for (const n of hits.slice(1, 6)) console.log(`  - ${n.label}  [${where(n)}]  id=${n.id}`)
  }
  const node = hits[0]
  console.log(`\n${node.label}  (${node.file_type})  ${where(node)}  community=${node.community}`)
  const info = semantic.files[node.source_file]
  if (info) {
    console.log(`\nBehavior of ${node.source_file}: ${info.summary}`)
    console.log(`  Business function: ${info.business_function}`)
    for (const o of info.outputs_and_side_effects ?? []) console.log(`  - ${o}`)
    const sym = info.key_symbols?.find(s => s.name === node.label.replace(/\(\)$/, ''))
    if (sym) console.log(`  This symbol: ${sym.does}`)
  }
  printLinks('Outgoing (this node -> others)', outgoing.get(node.id), l => l.target)
  printLinks('Incoming (others -> this node)', incoming.get(node.id), l => l.source)
  const code = snippet(node)
  if (code) console.log(`\nSource (first ${maxLines} lines):\n${code}`)
} else if (command === 'flow') {
  const keys = Object.keys(semantic.flows).filter(k => k.toLowerCase().includes(query.toLowerCase()))
  if (!keys.length) {
    console.log(query ? `No flow matches "${query}".` : 'Flows:')
    for (const k of Object.keys(semantic.flows).slice(0, 40)) console.log(`  - ${k}`)
    process.exit(0)
  }
  for (const k of keys.slice(0, 3)) {
    const f = semantic.flows[k]
    console.log(`\n${f.title}  (${k})\n${f.overview}\nSteps:`)
    f.steps?.forEach((s, i) => console.log(`  ${i + 1}. ${s.step}  [${s.file}]`))
    if (f.data_sources?.length) console.log(`Data sources: ${f.data_sources.join('; ')}`)
    if (f.unknowns?.length) console.log(`Not covered: ${f.unknowns.join('; ')}`)
  }
} else {
  console.log('Usage: query-graph.mjs find <text> | explain <label-or-id> [--lines=40] | flow [entry-path-text]')
  process.exit(1)
}
