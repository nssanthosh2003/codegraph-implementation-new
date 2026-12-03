// Phase 18: Azure DevOps PR Impact Reporting
// Aggregates affected components, APIs, stores, models, flows, and business capabilities for a PR.

import { analyzeImpact } from './impact-analysis.mjs'

export function generatePrImpactReport({ graph, changedFiles = [], prId = process.env.SYSTEM_PULLREQUEST_PULLREQUESTID ?? 'local-pr' }) {
  const targets = changedFiles.length > 0
    ? changedFiles
    : (graph.nodes ?? []).filter(n => n.type === 'PAGE' || n.type === 'COMPONENT').slice(0, 3).map(n => n.id)

  const components = new Set()
  const apis = new Set()
  const stores = new Set()
  const models = new Set()
  const flows = new Set()
  const capabilities = new Set()

  const capByFile = new Map()
  for (const e of graph.edges ?? []) {
    if (e.relationship === 'CONTAINS' && e.target.startsWith('capability:')) {
      capByFile.set(e.source, e.target)
    }
  }

  for (const t of targets) {
    const impact = analyzeImpact(graph, t)
    impact.affected_components.forEach(c => {
      components.add(c)
      if (capByFile.has(c)) capabilities.add(capByFile.get(c))
    })
    impact.affected_apis.forEach(a => apis.add(a))
    impact.affected_stores.forEach(s => stores.add(s))
    impact.affected_models.forEach(m => models.add(m))
    impact.affected_flows.forEach(f => flows.add(f))
  }

  return {
    generated_at: new Date().toISOString(),
    pull_request_id: prId,
    evaluated_targets: targets,
    affected_components: [...components],
    affected_apis: [...apis],
    affected_stores: [...stores],
    affected_models: [...models],
    affected_flows: [...flows],
    affected_business_capabilities: [...capabilities]
  }
}
