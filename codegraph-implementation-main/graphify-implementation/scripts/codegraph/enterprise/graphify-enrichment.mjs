// Phase 2: Graphify Enrichment Layer
// Converts Graphify graph.json + semantic.json into Canonical Graph nodes & edges.
// Retains Graphify as the primary semantic extraction engine.

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { NODE_TYPES, EDGE_TYPES, createNode, createEdge, sha256 } from './canonical-schema.mjs'

function inferNodeType(filePath) {
  const lower = filePath.toLowerCase()
  if (/\/(page|layout)\.tsx?$/.test(lower)) return NODE_TYPES.PAGE
  if (/\/api\/.+\/route\.ts$/.test(lower)) return NODE_TYPES.API_ENDPOINT
  if (/\/hooks?\//.test(lower) || /\/use[A-Z][^/]*\.tsx?$/.test(filePath)) return NODE_TYPES.HOOK
  if (/\/stores?\//.test(lower) || /store\.ts$/.test(lower)) return NODE_TYPES.STORE
  if (/\.types?\.ts$/.test(lower) || /\/types?\//.test(lower) || /dto\.ts$/i.test(lower)) return NODE_TYPES.DATA_MODEL
  if (/\/services?\//.test(lower) || /service\.ts$/i.test(lower)) return NODE_TYPES.SERVICE
  return NODE_TYPES.COMPONENT
}

export function computeSemanticFingerprint(sem) {
  if (!sem) return ''
  const payload = JSON.stringify({
    summary: sem.summary ?? '',
    business_function: sem.business_function ?? '',
    responsibilities: sem.responsibilities ?? [],
    inputs: sem.inputs ?? [],
    outputs: sem.outputs_and_side_effects ?? [],
    key_symbols: sem.key_symbols ?? []
  })
  return sha256(payload)
}

export function enrichFromGraphify({ root, graphJson, semanticJson }) {
  const nodesMap = new Map()
  const edgesMap = new Map()

  const addNode = node => {
    if (!nodesMap.has(node.id)) nodesMap.set(node.id, node)
  }
  const addEdge = edge => {
    const key = `${edge.source}::${edge.relationship}::${edge.target}`
    if (!edgesMap.has(key)) edgesMap.set(key, edge)
  }

  // 1. Convert Graphify semantic.files into canonical nodes + BUSINESS_CAPABILITY nodes
  for (const [filePath, sem] of Object.entries(semanticJson.files ?? {})) {
    const abs = join(root, filePath)
    const raw = existsSync(abs) ? readFileSync(abs, 'utf8') : ''
    const fileSha = raw ? sha256(raw) : (sem.hash ?? '')
    const semHash = computeSemanticFingerprint(sem)
    const type = inferNodeType(filePath)

    addNode(createNode({
      id: filePath,
      type,
      file_path: filePath,
      sha256: fileSha,
      semantic_hash: semHash,
      metadata: {
        summary: sem.summary ?? '',
        business_function: sem.business_function ?? '',
        responsibilities: sem.responsibilities ?? [],
        inputs: sem.inputs ?? [],
        outputs_and_side_effects: sem.outputs_and_side_effects ?? [],
        key_symbols: sem.key_symbols ?? []
      }
    }))

    if (sem.business_function) {
      const capId = `capability:${sha256(sem.business_function).slice(0, 12)}`
      addNode(createNode({
        id: capId,
        type: NODE_TYPES.BUSINESS_CAPABILITY,
        semantic_hash: sha256(sem.business_function),
        metadata: { name: sem.business_function }
      }))
      addEdge(createEdge({
        source: filePath,
        target: capId,
        relationship: EDGE_TYPES.CONTAINS,
        confidence: 0.9,
        source_type: 'graphify-semantic'
      }))
    }
  }

  // 2. Convert Graphify graph.json links between known files into USES / IMPORTS edges
  const byId = new Map((graphJson.nodes ?? []).map(n => [n.id, n]))
  for (const link of graphJson.links ?? []) {
    const srcFile = byId.get(link.source)?.source_file
    const tgtFile = byId.get(link.target)?.source_file
    if (!srcFile || !tgtFile || srcFile === tgtFile) continue
    if (!nodesMap.has(srcFile) || !nodesMap.has(tgtFile)) continue

    const rel = link.relation === 'IMPORTS' ? EDGE_TYPES.IMPORTS : EDGE_TYPES.USES
    addEdge(createEdge({
      source: srcFile,
      target: tgtFile,
      relationship: rel,
      confidence: 0.95,
      source_type: 'graphify-ast'
    }))
  }

  // 3. Convert Graphify semantic.flows into explicit FLOW nodes and PARTICIPATES_IN_FLOW paths
  for (const [entryFile, flow] of Object.entries(semanticJson.flows ?? {})) {
    const flowId = `flow:${entryFile}`
    addNode(createNode({
      id: flowId,
      type: NODE_TYPES.FLOW,
      file_path: entryFile,
      semantic_hash: sha256(JSON.stringify(flow)),
      metadata: {
        title: flow.title ?? entryFile,
        overview: flow.overview ?? '',
        data_sources: flow.data_sources ?? [],
        steps: flow.steps ?? []
      }
    }))

    const stepFiles = (flow.steps ?? []).map(s => s.file).filter(Boolean)
    const allFlowFiles = [...new Set([entryFile, ...(flow.files ?? []), ...stepFiles])]

    for (const f of allFlowFiles) {
      if (nodesMap.has(f)) {
        addEdge(createEdge({
          source: f,
          target: flowId,
          relationship: EDGE_TYPES.PARTICIPATES_IN_FLOW,
          confidence: 0.95,
          source_type: 'graphify-flow'
        }))
      }
    }

    // Sequential step-to-step edges
    for (let i = 0; i < stepFiles.length - 1; i++) {
      const a = stepFiles[i]
      const b = stepFiles[i + 1]
      if (a && b && a !== b && nodesMap.has(a) && nodesMap.has(b)) {
        addEdge(createEdge({
          source: a,
          target: b,
          relationship: EDGE_TYPES.USES,
          confidence: 0.85,
          source_type: 'graphify-flow-step'
        }))
      }
    }
  }

  return { nodesMap, edgesMap }
}
