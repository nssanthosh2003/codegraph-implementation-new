// Phase 11: Agentic Framework Integration
// Provides compact subgraphs as context to specialized agents instead of raw repository files.

import { analyzeImpact } from './impact-analysis.mjs'

export function extractSubgraph(graph, seedIds, depth = 2) {
  const nodesById = new Map((graph.nodes ?? []).map(n => [n.id, n]))
  const selectedIds = new Set(seedIds)

  for (let d = 0; d < depth; d++) {
    for (const e of graph.edges ?? []) {
      if (selectedIds.has(e.source)) selectedIds.add(e.target)
      if (selectedIds.has(e.target)) selectedIds.add(e.source)
    }
  }

  const nodes = [...selectedIds].map(id => nodesById.get(id)).filter(Boolean)
  const edges = (graph.edges ?? []).filter(e => selectedIds.has(e.source) && selectedIds.has(e.target))
  return { nodes, edges }
}

export function buildAgentContext(agentType, graph, targetId) {
  const subgraph = extractSubgraph(graph, targetId ? [targetId] : [], 2)
  switch (agentType) {
    case 'ArchitectureAgent':
      return { role: 'Architecture Agent', subgraph }
    case 'DrawioAgent':
      return { role: 'Draw.io Agent', nodes: subgraph.nodes, edges: subgraph.edges }
    case 'ImpactAnalysisAgent':
      return { role: 'Impact Analysis Agent', impact: targetId ? analyzeImpact(graph, targetId) : null }
    case 'DocumentationAgent':
      return {
        role: 'Documentation Agent',
        summaries: subgraph.nodes.map(n => ({ id: n.id, type: n.type, summary: n.metadata?.summary ?? '' }))
      }
    case 'RAGAgent':
      return { role: 'RAG Agent', context_nodes: subgraph.nodes.length, subgraph }
    default:
      return { role: agentType, subgraph }
  }
}
