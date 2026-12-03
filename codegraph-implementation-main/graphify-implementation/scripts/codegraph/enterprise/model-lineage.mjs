// Phase 5: Data Model Lineage
// Detects TypeScript interfaces, types, DTOs, response models, and domain models.
// Creates DATA_MODEL nodes and RETURNS_MODEL / USES_MODEL / STORES edges.

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { NODE_TYPES, EDGE_TYPES, createNode, createEdge, sha256 } from './canonical-schema.mjs'

export function mapDataModels({ root, nodesMap, edgesMap }) {
  const addNode = node => {
    if (!nodesMap.has(node.id)) nodesMap.set(node.id, node)
  }
  const addEdge = edge => {
    const key = `${edge.source}::${edge.relationship}::${edge.target}`
    if (!edgesMap.has(key)) edgesMap.set(key, edge)
  }

  const modelByName = new Map()

  // 1. Discover interfaces, types, and DTOs
  for (const node of [...nodesMap.values()]) {
    if (!node.file_path) continue
    const abs = join(root, node.file_path)
    if (!existsSync(abs)) continue
    const code = readFileSync(abs, 'utf8')

    const matches = code.matchAll(/export\s+(?:interface|type)\s+([A-Z][A-Za-z0-9_]*)/g)
    for (const m of matches) {
      const modelName = m[1]
      const modelId = `model:${modelName}`
      addNode(createNode({
        id: modelId,
        type: NODE_TYPES.DATA_MODEL,
        file_path: node.file_path,
        sha256: sha256(modelName + node.file_path),
        metadata: { name: modelName, defined_in: node.file_path }
      }))
      modelByName.set(modelName, modelId)

      if (node.type === NODE_TYPES.API_ENDPOINT) {
        addEdge(createEdge({
          source: node.id,
          target: modelId,
          relationship: EDGE_TYPES.RETURNS_MODEL,
          confidence: 0.9,
          source_type: 'model-lineage'
        }))
      } else if (node.type === NODE_TYPES.STORE) {
        addEdge(createEdge({
          source: node.id,
          target: modelId,
          relationship: EDGE_TYPES.STORES,
          confidence: 0.9,
          source_type: 'model-lineage'
        }))
      } else {
        addEdge(createEdge({
          source: node.id,
          target: modelId,
          relationship: EDGE_TYPES.USES_MODEL,
          confidence: 0.9,
          source_type: 'model-lineage'
        }))
      }
    }
  }
}
