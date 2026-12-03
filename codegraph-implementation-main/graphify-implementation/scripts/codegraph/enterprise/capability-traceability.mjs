// Phase 20: Business Capability Traceability
// Hierarchy: Repository -> Business Domain -> Capability -> Flow -> Component

import { NODE_TYPES } from './canonical-schema.mjs'

function inferDomain(text) {
  const lower = (text ?? '').toLowerCase()
  if (lower.includes('refund') || lower.includes('cancel')) return 'Refund Management'
  if (lower.includes('admin') || lower.includes('rbac') || lower.includes('permission')) return 'Admin & Access Control'
  if (lower.includes('seat') || lower.includes('ancillary')) return 'Ancillaries & Seating'
  return 'Flight Booking'
}

export function buildCapabilityMap(graph, repoName = 'SC-UI-ServiceCenterMain') {
  const nodesById = new Map((graph.nodes ?? []).map(n => [n.id, n]))
  const domains = new Map()

  for (const node of graph.nodes ?? []) {
    if (node.type !== NODE_TYPES.BUSINESS_CAPABILITY) continue
    const capName = node.metadata?.name ?? node.id
    const domain = inferDomain(capName)

    if (!domains.has(domain)) domains.set(domain, { domain, capabilities: [] })

    const components = (graph.edges ?? [])
      .filter(e => e.target === node.id && e.relationship === 'CONTAINS')
      .map(e => e.source)

    const flows = new Set()
    for (const c of components) {
      for (const e of graph.edges ?? []) {
        if (e.source === c && e.relationship === 'PARTICIPATES_IN_FLOW') {
          const flowNode = nodesById.get(e.target)
          flows.add(flowNode?.metadata?.title ?? e.target)
        }
      }
    }

    domains.get(domain).capabilities.push({
      id: node.id,
      capability: capName,
      flows: [...flows],
      components
    })
  }

  return {
    generated_at: new Date().toISOString(),
    repository: repoName,
    domains: [...domains.values()]
  }
}
