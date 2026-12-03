// Phase 17: Graph Diff Engine
// Compares Graph Version N vs Graph Version N+1 for commit-to-commit diffing.

export function diffGraphs(prevGraph, nextGraph) {
  const prevNodes = new Map((prevGraph?.nodes ?? []).map(n => [n.id, n]))
  const nextNodes = new Map((nextGraph?.nodes ?? []).map(n => [n.id, n]))

  const added_nodes = []
  const removed_nodes = []

  for (const [id, n] of nextNodes) {
    if (!prevNodes.has(id)) added_nodes.push(id)
  }
  for (const [id] of prevNodes) {
    if (!nextNodes.has(id)) removed_nodes.push(id)
  }

  const edgeKey = e => `${e.source}::${e.relationship}::${e.target}`
  const prevEdges = new Set((prevGraph?.edges ?? []).map(edgeKey))
  const nextEdges = new Set((nextGraph?.edges ?? []).map(edgeKey))

  const added_edges = [...nextEdges].filter(k => !prevEdges.has(k))
  const removed_edges = [...prevEdges].filter(k => !nextEdges.has(k))

  return {
    generated_at: new Date().toISOString(),
    added_nodes,
    removed_nodes,
    added_edges,
    removed_edges
  }
}
