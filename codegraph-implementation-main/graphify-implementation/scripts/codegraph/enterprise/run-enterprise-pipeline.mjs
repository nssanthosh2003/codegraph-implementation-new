#!/usr/bin/env node

// Enterprise Knowledge Graph Platform Orchestrator (Built on top of Graphify)
// Retains Graphify as the primary semantic extraction engine and runs Phases 1-13.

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
import { buildRagIndex, hybridGraphRetrieve } from './rag-engine.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const graphifyOut = join(root, 'graphify-out')
const enterpriseOut = join(graphifyOut, 'enterprise')
const diagramsOut = join(enterpriseOut, 'diagrams')

mkdirSync(diagramsOut, { recursive: true })

const graphJsonPath = join(graphifyOut, 'graph.json')
const semanticJsonPath = join(graphifyOut, 'semantic.json')

if (!existsSync(graphJsonPath) || !existsSync(semanticJsonPath)) {
  console.error('Graphify outputs (graph.json / semantic.json) not found in graphify-out/.')
  process.exit(1)
}

const graphJson = JSON.parse(readFileSync(graphJsonPath, 'utf8'))
const semanticJson = JSON.parse(readFileSync(semanticJsonPath, 'utf8'))

const canonicalPath = join(enterpriseOut, 'canonical-graph.json')
const prevGraph = existsSync(canonicalPath) ? JSON.parse(readFileSync(canonicalPath, 'utf8')) : null

// Phases 1-2: Canonical Graph + Graphify Enrichment
const { nodesMap, edgesMap } = enrichFromGraphify({ root, graphJson, semanticJson })

// Phases 3-5: Endpoint Discovery, State Store Mapping, Data Model Lineage
discoverEndpoints({ root, nodesMap, edgesMap })
mapStateStores({ root, nodesMap, edgesMap })
mapDataModels({ root, nodesMap, edgesMap })

const nextGraph = createCanonicalGraph('1.0.0')
nextGraph.nodes = [...nodesMap.values()]
nextGraph.edges = [...edgesMap.values()]
writeFileSync(canonicalPath, JSON.stringify(nextGraph, null, 2), 'utf8')

// Phases 6-8: Semantic Hash + Azure DevOps Incremental Sync + Graph Delta Engine
const changedFiles = getGitChangedFiles(root)
const syncResult = runIncrementalSync({ prevGraph, nextGraph, commitId: 'HEAD', changedFiles })
writeFileSync(join(enterpriseOut, 'graph-delta.json'), JSON.stringify(syncResult, null, 2), 'utf8')

// Phase 9: Neo4j Cypher Generation & Optional Push
const cypher = generateNeo4jCypher(syncResult.delta, { commitId: 'HEAD', graphVersion: '1.0.0' })
writeFileSync(join(enterpriseOut, 'neo4j-sync.cypher'), cypher, 'utf8')
const neo4jStatus = await pushToNeo4j(cypher)

// Phase 10: Impact Analysis Sample (on first PAGE or COMPONENT node)
const sampleTarget = nextGraph.nodes.find(n => n.type === 'PAGE' || n.type === 'COMPONENT')?.id
const impactReport = sampleTarget ? analyzeImpact(nextGraph, sampleTarget) : null
if (impactReport) {
  writeFileSync(join(enterpriseOut, 'impact-report.json'), JSON.stringify(impactReport, null, 2), 'utf8')
}

// Phase 11: Agentic Framework Subgraph Contexts
const agentContexts = {
  architecture: buildAgentContext('ArchitectureAgent', nextGraph, sampleTarget),
  impact: buildAgentContext('ImpactAnalysisAgent', nextGraph, sampleTarget),
  documentation: buildAgentContext('DocumentationAgent', nextGraph, sampleTarget)
}
writeFileSync(join(enterpriseOut, 'agent-contexts.json'), JSON.stringify(agentContexts, null, 2), 'utf8')

// Phase 12: Draw.io Diagram Generation
writeFileSync(join(diagramsOut, 'components.drawio'), generateDrawioXml(nextGraph, { diagramName: 'Component Architecture', filterTypes: ['PAGE', 'COMPONENT', 'HOOK'] }), 'utf8')
writeFileSync(join(diagramsOut, 'flows.drawio'), generateDrawioXml(nextGraph, { diagramName: 'Application Flows', filterTypes: ['PAGE', 'FLOW', 'API_ENDPOINT'] }), 'utf8')
writeFileSync(join(diagramsOut, 'services.drawio'), generateDrawioXml(nextGraph, { diagramName: 'Service & Store Interactions', filterTypes: ['COMPONENT', 'API_ENDPOINT', 'STORE', 'DATA_MODEL'] }), 'utf8')
writeFileSync(join(diagramsOut, 'capabilities.drawio'), generateDrawioXml(nextGraph, { diagramName: 'Business Capability Map', filterTypes: ['BUSINESS_CAPABILITY', 'PAGE', 'FLOW'] }), 'utf8')

// Phase 13: RAG Index & Hybrid Graph Retrieval
const ragIndex = buildRagIndex(nextGraph)
writeFileSync(join(enterpriseOut, 'rag-index.json'), JSON.stringify(ragIndex, null, 2), 'utf8')
const sampleRag = hybridGraphRetrieve(nextGraph, ragIndex, 'refund amount popup')

console.log('Enterprise Graphify Pipeline Complete:')
console.log(`  Canonical Nodes: ${nextGraph.nodes.length}`)
console.log(`  Canonical Edges: ${nextGraph.edges.length}`)
console.log(`  Delta Summary:   +${syncResult.delta.summary.added_nodes} / ~${syncResult.delta.summary.updated_nodes} / -${syncResult.delta.summary.removed_nodes} nodes`)
console.log(`  Neo4j Sync:      ${neo4jStatus.executed ? 'Executed' : neo4jStatus.reason}`)
console.log(`  RAG Index:       ${ragIndex.total_entries} embedded entities (sample query matches: ${sampleRag.top_matches.length})`)
console.log(`  Outputs written: graphify-out/enterprise/`)
