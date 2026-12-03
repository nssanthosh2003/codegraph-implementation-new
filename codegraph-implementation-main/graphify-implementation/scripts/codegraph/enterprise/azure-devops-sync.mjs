// Phase 7: Azure DevOps Incremental Sync
// Handles Service Hooks, Git Push Events, and Pull Request Merge Events.
// Pipeline: Commit -> Changed Files -> SHA256 Compare -> Semantic Compare -> Graph Delta -> Neo4j Update

import { execSync } from 'node:child_process'
import { computeGraphDelta } from './delta-engine.mjs'

export function parseAzureDevOpsEvent(payload = {}) {
  const eventType = payload.eventType ?? 'git.push'
  const resource = payload.resource ?? {}
  const commitId =
    resource.commits?.[0]?.commitId ??
    resource.lastMergeSourceCommit?.commitId ??
    process.env.BUILD_SOURCEVERSION ??
    'HEAD'

  const changedFiles = new Set()
  for (const c of resource.commits ?? []) {
    for (const ch of c.changes ?? []) {
      if (ch.item?.path) changedFiles.add(ch.item.path.replace(/^\/+/, ''))
    }
  }

  return { eventType, commitId, changedFiles: [...changedFiles] }
}

export function getGitChangedFiles(cwd, baseRef = 'HEAD~1', targetRef = 'HEAD') {
  try {
    const out = execSync(`git diff --name-only ${baseRef} ${targetRef}`, { cwd, encoding: 'utf8' })
    return out.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
  } catch {
    return []
  }
}

export function runIncrementalSync({ prevGraph, nextGraph, commitId = 'HEAD', changedFiles = [] }) {
  const delta = computeGraphDelta(prevGraph, nextGraph)
  return {
    commit_id: commitId,
    changed_files_count: changedFiles.length,
    changed_files: changedFiles,
    delta
  }
}
