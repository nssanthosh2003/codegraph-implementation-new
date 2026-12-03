// Phase 8: Graph Delta Engine
// Computes incremental graph deltas without regenerating the entire graph.

import { classifyChange } from './semantic-hash.mjs'

export function computeGraphDelta(prevGraph, nextGraph) {
  const prevNodes = new Map((prevGraph?.nodes ?? []).map(n => [n.id, n]))
  const nextNodes = new Map((nextGraph?.nodes ?? []).map(n => [n.id, n]))

  const added_nodes = []
  const removed_nodes = []
  const updated_nodes = []

  for (const [id, nextNode] of nextNodes) {
    const prevNode = prevNodes.get(id)
    if (!prevNode) {
      added_nodes.push(nextNode)
    } else {
      const change = classifyChange(prevNode, nextNode)
      if (change.action !== 'IGNORE') {
        updated_nodes.push({
          id,
          action: change.action,
          similarity: Number(change.similarity.toFixed(4)),
          reason: change.reason,
          node: nextNode
        })
      }
    }
  }

  for (const [id, prevNode] of prevNodes) {
    if (!nextNodes.has(id)) {
      removed_nodes.push(prevNode)
    }
  }

  const edgeKey = e => `${e.source}::${e.relationship}::${e.target}`
  const prevEdges = new Map((prevGraph?.edges ?? []).map(e => [edgeKey(e), e]))
  const nextEdges = new Map((nextGraph?.edges ?? []).map(e => [edgeKey(e), e]))

  const added_edges = []
  const removed_edges = []

  for (const [k, e] of nextEdges) {
    if (!prevEdges.has(k)) added_edges.push(e)
  }
  for (const [k, e] of prevEdges) {
    if (!nextEdges.has(k)) removed_edges.push(e)
  }

  return {
    generated_at: new Date().toISOString(),
    summary: {
      added_nodes: added_nodes.length,
      removed_nodes: removed_nodes.length,
      updated_nodes: updated_nodes.length,
      added_edges: added_edges.length,
      removed_edges: removed_edges.length
    },
    added_nodes,
    removed_nodes,
    added_edges,
    removed_edges,
    updated_nodes
  }
}
