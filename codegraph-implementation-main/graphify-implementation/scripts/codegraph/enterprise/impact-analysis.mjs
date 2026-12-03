// Phase 10: Impact Analysis Engine
// Traverses the canonical graph to determine affected components, flows, APIs, and stores.

import { NODE_TYPES } from './canonical-schema.mjs'

export function analyzeImpact(graph, targetNodeId, maxDepth = 4) {
  const nodesById = new Map((graph.nodes ?? []).map(n => [n.id, n]))
  const reverseAdj = new Map()
  const forwardAdj = new Map()

  for (const e of graph.edges ?? []) {
    if (!forwardAdj.has(e.source)) forwardAdj.set(e.source, [])
    if (!reverseAdj.has(e.target)) reverseAdj.set(e.target, [])
    forwardAdj.get(e.source).push(e.target)
    reverseAdj.get(e.target).push(e.source)
  }

  const visited = new Set([targetNodeId])
  const queue = [{ id: targetNodeId, depth: 0 }]

  while (queue.length > 0) {
    const { id, depth } = queue.shift()
    if (depth >= maxDepth) continue
    const neighbors = [
      ...(reverseAdj.get(id) ?? []),
      ...(forwardAdj.get(id) ?? [])
    ]
    for (const nextId of neighbors) {
      if (!visited.has(nextId)) {
        visited.add(nextId)
        queue.push({ id: nextId, depth: depth + 1 })
      }
    }
  }

  const affected = [...visited]
    .filter(id => id !== targetNodeId)
    .map(id => nodesById.get(id))
    .filter(Boolean)

  return {
    target: targetNodeId,
    total_affected: affected.length,
    affected_components: affected.filter(n => n.type === NODE_TYPES.COMPONENT || n.type === NODE_TYPES.PAGE).map(n => n.id),
    affected_flows: affected.filter(n => n.type === NODE_TYPES.FLOW).map(n => n.id),
    affected_apis: affected.filter(n => n.type === NODE_TYPES.API_ENDPOINT).map(n => n.id),
    affected_stores: affected.filter(n => n.type === NODE_TYPES.STORE).map(n => n.id),
    affected_models: affected.filter(n => n.type === NODE_TYPES.DATA_MODEL).map(n => n.id)
  }
}
