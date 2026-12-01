#!/usr/bin/env node

import { Project, SyntaxKind } from 'ts-morph'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const root = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..'
)

const tsconfigPath = join(root, 'tsconfig.json')
const outputDirectory = join(root, 'tsmorph-out')
const graphPath = join(outputDirectory, 'graph.json')

if (!existsSync(tsconfigPath)) {
  console.error(`tsconfig.json not found at ${tsconfigPath}`)
  process.exit(1)
}

if (!existsSync(outputDirectory)) {
  mkdirSync(outputDirectory, { recursive: true })
}

const normalizePath = path => path.replaceAll('\\', '/')

const createId = text =>
  createHash('sha1').update(text).digest('hex')

console.log('Loading TypeScript project...')

const project = new Project({
  tsConfigFilePath: tsconfigPath,
  skipAddingFilesFromTsConfig: false
})

const sourceFiles = project.getSourceFiles().filter(sourceFile => {
  const path = normalizePath(
    relative(root, sourceFile.getFilePath())
  )

  return (
    path.startsWith('src/') &&
    !path.endsWith('.d.ts') &&
    !path.includes('/node_modules/')
  )
})

console.log(`Found ${sourceFiles.length} source files.`)

const nodes = []
const links = []

const nodeIds = new Set()
const linkIds = new Set()

function addNode(node) {

  if (nodeIds.has(node.id)) return

  nodeIds.add(node.id)
  nodes.push(node)
}

function addLink(source, target, relation) {

  const linkId = `${source}|${target}|${relation}`

  if (source === target) return
  if (linkIds.has(linkId)) return

  linkIds.add(linkId)

  links.push({
    source,
    target,
    relation
  })
}

function addSymbolNode({
  filePath,
  name,
  type,
  line
}) {

  const id = createId(
    `${filePath}:${type}:${name}:${line}`
  )

  addNode({
    id,
    label: name,
    norm_label: name.toLowerCase(),
    file_type: 'code',
    symbol_type: type,
    source_file: filePath,
    source_location: `L${line}`
  })

  return id
}

for (const sourceFile of sourceFiles) {

  const filePath = normalizePath(
    relative(root, sourceFile.getFilePath())
  )

  console.log(`Analyzing: ${filePath}`)

  const fileNodeId = createId(`file:${filePath}`)

  addNode({
    id: fileNodeId,
    label: filePath,
    norm_label: filePath.toLowerCase(),
    file_type: 'code',
    symbol_type: 'file',
    source_file: filePath,
    source_location: 'L1'
  })


  // ---------------------------------------------------
  // IMPORTS
  // ---------------------------------------------------

  for (
    const importDeclaration of
    sourceFile.getImportDeclarations()
  ) {

    const importedFile =
      importDeclaration.getModuleSpecifierSourceFile()

    if (!importedFile) continue

    const importedPath = normalizePath(
      relative(root, importedFile.getFilePath())
    )

    if (!importedPath.startsWith('src/')) continue
    if (importedPath.endsWith('.d.ts')) continue

    const importedNodeId =
      createId(`file:${importedPath}`)

    addNode({
      id: importedNodeId,
      label: importedPath,
      norm_label: importedPath.toLowerCase(),
      file_type: 'code',
      symbol_type: 'file',
      source_file: importedPath,
      source_location: 'L1'
    })

    addLink(
      fileNodeId,
      importedNodeId,
      'IMPORTS'
    )
  }


  // ---------------------------------------------------
  // NORMAL FUNCTIONS
  // ---------------------------------------------------

  for (
    const functionDeclaration of
    sourceFile.getFunctions()
  ) {

    const name =
      functionDeclaration.getName() ??
      'anonymousFunction'

    const line =
      functionDeclaration.getStartLineNumber()

    const functionNodeId =
      addSymbolNode({
        filePath,
        name,
        type: 'function',
        line
      })

    addLink(
      fileNodeId,
      functionNodeId,
      'DECLARES'
    )
  }


  // ---------------------------------------------------
  // CLASSES AND METHODS
  // ---------------------------------------------------

  for (
    const classDeclaration of
    sourceFile.getClasses()
  ) {

    const name =
      classDeclaration.getName() ??
      'anonymousClass'

    const line =
      classDeclaration.getStartLineNumber()

    const classNodeId =
      addSymbolNode({
        filePath,
        name,
        type: 'class',
        line
      })

    addLink(
      fileNodeId,
      classNodeId,
      'DECLARES'
    )

    for (
      const method of
      classDeclaration.getMethods()
    ) {

      const methodName =
        `${name}.${method.getName()}`

      const methodLine =
        method.getStartLineNumber()

      const methodNodeId =
        addSymbolNode({
          filePath,
          name: methodName,
          type: 'method',
          line: methodLine
        })

      addLink(
        classNodeId,
        methodNodeId,
        'DECLARES'
      )
    }
  }


  // ---------------------------------------------------
  // ARROW FUNCTIONS
  // ---------------------------------------------------

  for (
    const variableDeclaration of
    sourceFile.getVariableDeclarations()
  ) {

    const initializer =
      variableDeclaration.getInitializer()

    if (!initializer) continue

    const kind = initializer.getKind()

    const isFunction =
      kind === SyntaxKind.ArrowFunction ||
      kind === SyntaxKind.FunctionExpression

    if (!isFunction) continue

    const name =
      variableDeclaration.getName()

    const line =
      variableDeclaration.getStartLineNumber()

    const functionNodeId =
      addSymbolNode({
        filePath,
        name,
        type: 'function-variable',
        line
      })

    addLink(
      fileNodeId,
      functionNodeId,
      'DECLARES'
    )
  }


  // ---------------------------------------------------
  // FUNCTION CALLS
  // ---------------------------------------------------

  for (
    const callExpression of
    sourceFile.getDescendantsOfKind(
      SyntaxKind.CallExpression
    )
  ) {

    const expression =
      callExpression
        .getExpression()
        .getText()

    const line =
      callExpression.getStartLineNumber()

    const callNodeId =
      createId(
        `${filePath}:call:${expression}:${line}`
      )

    addNode({
      id: callNodeId,
      label: expression,
      norm_label: expression.toLowerCase(),
      file_type: 'code',
      symbol_type: 'call',
      source_file: filePath,
      source_location: `L${line}`
    })

    addLink(
      fileNodeId,
      callNodeId,
      'CALLS'
    )
  }
}


// ---------------------------------------------------
// CREATE GRAPH
// ---------------------------------------------------

const graph = {

  schema_version: 1,

  generator: 'ts-morph',

  generated_at:
    new Date().toISOString(),

  statistics: {
    files: sourceFiles.length,
    nodes: nodes.length,
    links: links.length
  },

  nodes,

  links
}


// ---------------------------------------------------
// SAVE GRAPH
// ---------------------------------------------------

writeFileSync(
  graphPath,
  JSON.stringify(graph, null, 2),
  'utf8'
)

console.log('')
console.log('ts-morph graph created successfully.')
console.log(`Files: ${sourceFiles.length}`)
console.log(`Nodes: ${nodes.length}`)
console.log(`Links: ${links.length}`)
console.log(`Output: ${graphPath}`)