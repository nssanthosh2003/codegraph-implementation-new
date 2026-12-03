#!/usr/bin/env node

// Phase 23: Continuous Enterprise Orchestrator
// Runs incremental synchronization, governance, validation, evidence, quality scoring,
// diffing, PR impact reporting, security graph, capability traceability, Draw.io,
// agent memory/context, and RAG refresh inside graphify-out/enterprise/.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createCanonicalGraph } from './canonical-schema.mjs'
import { enrichFromGraphify } from './graphify-enrichment.mjs'
import { discoverEndpoints } from './endpoint-discovery.mjs'
import { mapStateStores } from './store-mapping.mjs'
import { mapDataModels } from './model-lineage.mjs'
import { runIncrementalSync, getGitChangedFiles } from './azure-devops-sync.mjs'
import { generateNeo4jCypher, pushToNeo4j } from './neo4j-sync.mjs'
import { analyzeImpact } from './impact-analysis.mjs'
import { buildAgentContext } from './agent-context.mjs'
import { generateDrawioXml } from './drawio-generator.mjs'
import { buildRagIndex } from './rag-engine.mjs'

import { validateGraph } from './graph-validation.mjs'
import { attachDependencyEvidence } from './dependency-evidence.mjs'
import { scoreGraphQuality } from './graph-quality.mjs'
import { diffGraphs } from './graph-diff.mjs'
import { generatePrImpactReport } from './pr-impact-report.mjs'
import { buildSecurityGraph } from './security-graph.mjs'
import { buildCapabilityMap } from './capability-traceability.mjs'
import { expandNode } from './subgraph-retrieval.mjs'
import { updateAgentMemory } from './agent-memory.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const graphifyOut = join(root, 'graphify-out')
const enterpriseOut = join(graphifyOut, 'enterprise')
const diagramsOut = join(enterpriseOut, 'diagrams')

mkdirSync(diagramsOut, { recursive: true })

const graphJson = JSON.parse(readFileSync(join(graphifyOut, 'graph.json'), 'utf8'))
const semanticJson = JSON.parse(readFileSync(join(graphifyOut, 'semantic.json'), 'utf8'))

const canonicalPath = join(enterpriseOut, 'canonical-graph.json')
const prevGraph = existsSync(canonicalPath) ? JSON.parse(readFileSync(canonicalPath, 'utf8')) : null

// 1. Graphify Enrichment + Discovery (Phases 1-5)
const { nodesMap, edgesMap } = enrichFromGraphify({ root, graphJson, semanticJson })
discoverEndpoints({ root, nodesMap, edgesMap })
mapStateStores({ root, nodesMap, edgesMap })
mapDataModels({ root, nodesMap, edgesMap })

let nextGraph = createCanonicalGraph('1.0.0')
nextGraph.nodes = [...nodesMap.values()]
nextGraph.edges = [...edgesMap.values()]

// 2. Dependency Evidence Engine (Phase 15)
nextGraph = attachDependencyEvidence({ root, graph: nextGraph })
writeFileSync(canonicalPath, JSON.stringify(nextGraph, null, 2), 'utf8')

// 3. Graph Delta & Diff (Phases 6-8, 17)
const changedFiles = getGitChangedFiles(root)
const syncResult = runIncrementalSync({ prevGraph, nextGraph, commitId: 'HEAD', changedFiles })
writeFileSync(join(enterpriseOut, 'graph-delta.json'), JSON.stringify(syncResult, null, 2), 'utf8')

const diffReport = diffGraphs(prevGraph, nextGraph)
writeFileSync(join(enterpriseOut, 'graph-diff-report.json'), JSON.stringify(diffReport, null, 2), 'utf8')

// 4. Graph Validation & Quality Scoring (Phases 14, 16)
const validationReport = validateGraph(nextGraph)
writeFileSync(join(enterpriseOut, 'graph-validation-report.json'), JSON.stringify(validationReport, null, 2), 'utf8')

const qualityReport = scoreGraphQuality(nextGraph, validationReport)
writeFileSync(join(enterpriseOut, 'graph-quality.json'), JSON.stringify(qualityReport, null, 2), 'utf8')

// 5. Neo4j Incremental Update (Phase 9)
const cypher = generateNeo4jCypher(syncResult.delta, { commitId: 'HEAD', graphVersion: '1.0.0' })
writeFileSync(join(enterpriseOut, 'neo4j-sync.cypher'), cypher, 'utf8')
const neo4jStatus = await pushToNeo4j(cypher)

// 6. Impact Analysis & Azure DevOps PR Impact Report (Phases 10, 18)
const sampleTarget = nextGraph.nodes.find(n => n.type === 'PAGE' || n.type === 'COMPONENT')?.id
const impactReport = sampleTarget ? analyzeImpact(nextGraph, sampleTarget) : null
if (impactReport) {
  writeFileSync(join(enterpriseOut, 'impact-report.json'), JSON.stringify(impactReport, null, 2), 'utf8')
}

const prImpactReport = generatePrImpactReport({ graph: nextGraph, changedFiles })
writeFileSync(join(enterpriseOut, 'pr-impact-report.json'), JSON.stringify(prImpactReport, null, 2), 'utf8')

// 7. Security Knowledge Graph & Capability Traceability (Phases 19, 20)
const securityGraph = buildSecurityGraph({ root, graph: nextGraph })
writeFileSync(join(enterpriseOut, 'security-graph.json'), JSON.stringify(securityGraph, null, 2), 'utf8')

const capabilityMap = buildCapabilityMap(nextGraph)
writeFileSync(join(enterpriseOut, 'capability-map.json'), JSON.stringify(capabilityMap, null, 2), 'utf8')

// 8. Draw.io Refresh (Phase 12)
writeFileSync(join(diagramsOut, 'components.drawio'), generateDrawioXml(nextGraph, { diagramName: 'Component Architecture', filterTypes: ['PAGE', 'COMPONENT', 'HOOK'] }), 'utf8')
writeFileSync(join(diagramsOut, 'flows.drawio'), generateDrawioXml(nextGraph, { diagramName: 'Application Flows', filterTypes: ['PAGE', 'FLOW', 'API_ENDPOINT'] }), 'utf8')
writeFileSync(join(diagramsOut, 'services.drawio'), generateDrawioXml(nextGraph, { diagramName: 'Service & Store Interactions', filterTypes: ['COMPONENT', 'API_ENDPOINT', 'STORE', 'DATA_MODEL'] }), 'utf8')
writeFileSync(join(diagramsOut, 'capabilities.drawio'), generateDrawioXml(nextGraph, { diagramName: 'Business Capability Map', filterTypes: ['BUSINESS_CAPABILITY', 'PAGE', 'FLOW'] }), 'utf8')

// 9. Agent Contexts, Subgraph Retrieval & Agent Memory (Phases 11, 21, 22)
const agentContexts = {
  architecture: buildAgentContext('ArchitectureAgent', nextGraph, sampleTarget),
  impact: buildAgentContext('ImpactAnalysisAgent', nextGraph, sampleTarget),
  documentation: buildAgentContext('DocumentationAgent', nextGraph, sampleTarget),
  sample_expansion: sampleTarget ? expandNode(nextGraph, sampleTarget, 2) : null
}
writeFileSync(join(enterpriseOut, 'agent-contexts.json'), JSON.stringify(agentContexts, null, 2), 'utf8')

const memoryPath = join(enterpriseOut, 'agent-memory.json')
const agentMemory = updateAgentMemory(memoryPath, {
  impactReport,
  validationReport,
  securityGraph,
  delta: syncResult.delta
})
writeFileSync(memoryPath, JSON.stringify(agentMemory, null, 2), 'utf8')

// 10. RAG Refresh (Phase 13)
const ragIndex = buildRagIndex(nextGraph)
writeFileSync(join(enterpriseOut, 'rag-index.json'), JSON.stringify(ragIndex, null, 2), 'utf8')

console.log('Continuous Enterprise Sync Complete:')
console.log(`  Validation:      ${validationReport.status} (orphans=${validationReport.orphan_nodes}, broken=${validationReport.broken_edges}, duplicates=${validationReport.duplicate_nodes})`)
console.log(`  Quality Score:   ${qualityReport.quality_score}/100 (coverage=${qualityReport.coverage}%, confidence=${qualityReport.confidence}%)`)
console.log(`  Security Edges:  ${securityGraph.security_edges.length}`)
console.log(`  Capabilities:    ${capabilityMap.domains.length} domain(s)`)
console.log(`  Neo4j Sync:      ${neo4jStatus.executed ? 'Executed' : neo4jStatus.reason}`)
console.log(`  Outputs written: graphify-out/enterprise/`)
