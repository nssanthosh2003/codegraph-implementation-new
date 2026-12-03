// Phase 21: Subgraph Retrieval Engine
// Supports Node Expansion, Flow Expansion, and Capability Expansion for focused agent contexts.

import { extractSubgraph } from './agent-context.mjs'

export function expandNode(graph, nodeId, depth = 2) {
  return extractSubgraph(graph, [nodeId], depth)
}

export function expandFlow(graph, flowId) {
  const members = (graph.edges ?? [])
    .filter(e => e.target === flowId && e.relationship === 'PARTICIPATES_IN_FLOW')
    .map(e => e.source)
  return extractSubgraph(graph, [flowId, ...members], 1)
}

export function expandCapability(graph, capabilityId) {
  const components = (graph.edges ?? [])
    .filter(e => e.target === capabilityId && e.relationship === 'CONTAINS')
    .map(e => e.source)
  return extractSubgraph(graph, [capabilityId, ...components], 1)
}
