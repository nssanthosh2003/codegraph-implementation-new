// Phase 22: Agent Memory Layer
// Persists Previous Impact Reports, Architecture Findings, Known Risks, and Previous Graph Deltas.

import { existsSync, readFileSync } from 'node:fs'

export function updateAgentMemory(memoryPath, { impactReport, validationReport, securityGraph, delta }) {
  const memory = existsSync(memoryPath)
    ? JSON.parse(readFileSync(memoryPath, 'utf8'))
    : {
        schema_version: '1.0.0',
        previous_impact_reports: [],
        architecture_findings: [],
        known_risks: [],
        previous_graph_deltas: []
      }

  const ts = new Date().toISOString()

  if (impactReport) {
    memory.previous_impact_reports.unshift({ timestamp: ts, ...impactReport })
    memory.previous_impact_reports = memory.previous_impact_reports.slice(0, 20)
  }

  if (validationReport) {
    memory.architecture_findings.unshift({
      timestamp: ts,
      status: validationReport.status,
      orphan_nodes: validationReport.orphan_nodes,
      circular_dependencies: validationReport.circular_dependencies
    })
    memory.architecture_findings = memory.architecture_findings.slice(0, 20)
  }

  if (securityGraph) {
    const taintEdges = (securityGraph.security_edges ?? []).filter(e => e.relationship === 'TAINT_FLOW')
    if (taintEdges.length > 0) {
      memory.known_risks.unshift({ timestamp: ts, taint_flows: taintEdges })
      memory.known_risks = memory.known_risks.slice(0, 20)
    }
  }

  if (delta) {
    memory.previous_graph_deltas.unshift({ timestamp: ts, summary: delta.summary })
    memory.previous_graph_deltas = memory.previous_graph_deltas.slice(0, 20)
  }

  memory.last_updated = ts
  return memory
}
