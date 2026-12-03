// Phase 16: Graph Quality Scoring Engine
// Computes coverage, density, orphan/duplicate rates, confidence, validation, and completeness scores.

export function scoreGraphQuality(graph, validationReport) {
  const nodes = graph.nodes ?? []
  const edges = graph.edges ?? []
  const nodeCount = nodes.length || 1
  const edgeCount = edges.length

  const orphanRate = (validationReport.orphan_nodes ?? 0) / nodeCount
  const duplicateRate = (validationReport.duplicate_nodes ?? 0) / nodeCount
  const density = nodeCount > 1 ? edgeCount / (nodeCount * (nodeCount - 1)) : 0

  const avgConfidence = edgeCount > 0
    ? edges.reduce((s, e) => s + (e.confidence ?? 0.9), 0) / edgeCount
    : 1

  const withSummary = nodes.filter(n => n.metadata?.summary || n.metadata?.name || n.metadata?.title).length
  const coverage = Math.round((withSummary / nodeCount) * 100)
  const validationScore = validationReport.status === 'PASS'
    ? Math.max(0, Math.round(100 - orphanRate * 30))
    : Math.max(0, Math.round(70 - orphanRate * 30))
  const confidence = Math.round(avgConfidence * 100)
  const completeness = Math.round((coverage * 0.5) + (validationScore * 0.5))
  const qualityScore = Math.round((coverage + confidence + validationScore + completeness) / 4)

  return {
    generated_at: new Date().toISOString(),
    node_count: nodes.length,
    edge_count: edgeCount,
    coverage,
    graph_density: Number(density.toFixed(4)),
    orphan_rate: Number(orphanRate.toFixed(4)),
    duplicate_rate: Number(duplicateRate.toFixed(4)),
    confidence,
    validation_score: validationScore,
    completeness_score: completeness,
    quality_score: qualityScore
  }
}
