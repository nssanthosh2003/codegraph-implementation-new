// Phase 14: Graph Consistency Validation Engine
// Validates orphan nodes, duplicate nodes, broken relationships, circular dependencies,
// and missing/invalid flow, endpoint, data model, and store references.

export function validateGraph(graph) {
  const nodes = graph.nodes ?? []
  const edges = graph.edges ?? []

  const seenIds = new Set()
  const duplicateNodes = []
  for (const n of nodes) {
    if (seenIds.has(n.id)) duplicateNodes.push(n.id)
    seenIds.add(n.id)
  }

  const connected = new Set()
  const brokenEdges = []
  for (const e of edges) {
    if (!seenIds.has(e.source) || !seenIds.has(e.target)) {
      brokenEdges.push(e)
    } else {
      connected.add(e.source)
      connected.add(e.target)
    }
  }

  const orphanNodes = nodes.filter(n => !connected.has(n.id)).map(n => n.id)

  // Detect circular dependencies (DFS)
  const adj = new Map()
  for (const e of edges) {
    if (!adj.has(e.source)) adj.set(e.source, [])
    adj.get(e.source).push(e.target)
  }
  const visiting = new Set()
  const visited = new Set()
  const circularDependencies = []

  function dfs(u, path = []) {
    visiting.add(u)
    for (const v of adj.get(u) ?? []) {
      if (visiting.has(v)) {
        circularDependencies.push([...path, u, v])
      } else if (!visited.has(v)) {
        dfs(v, [...path, u])
      }
    }
    visiting.delete(u)
    visited.add(u)
  }
  for (const id of seenIds) {
    if (!visited.has(id)) dfs(id)
  }

  const missingFlowRefs = edges
    .filter(e => e.relationship === 'PARTICIPATES_IN_FLOW' && (!seenIds.has(e.source) || !seenIds.has(e.target)))
  const invalidEndpointRefs = edges
    .filter(e => e.relationship === 'CALLS_API' && !seenIds.has(e.target))
  const missingModelRefs = edges
    .filter(e => (e.relationship === 'USES_MODEL' || e.relationship === 'RETURNS_MODEL') && !seenIds.has(e.target))
  const invalidStoreRefs = edges
    .filter(e => (e.relationship === 'READS_STATE' || e.relationship === 'WRITES_STATE') && !seenIds.has(e.target))

  const hasErrors = brokenEdges.length > 0 || duplicateNodes.length > 0

  return {
    generated_at: new Date().toISOString(),
    status: hasErrors ? 'FAIL' : 'PASS',
    orphan_nodes: orphanNodes.length,
    broken_edges: brokenEdges.length,
    duplicate_nodes: duplicateNodes.length,
    circular_dependencies: circularDependencies.length,
    missing_flow_references: missingFlowRefs.length,
    invalid_endpoint_references: invalidEndpointRefs.length,
    missing_model_references: missingModelRefs.length,
    invalid_store_references: invalidStoreRefs.length,
    details: {
      orphan_node_ids: orphanNodes,
      duplicate_node_ids: duplicateNodes,
      broken_edges: brokenEdges,
      circular_dependencies: circularDependencies.slice(0, 10)
    }
  }
}
