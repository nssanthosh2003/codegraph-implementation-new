/**
 * Release Notes Parser Utility
 * 
 * Parses markdown release notes files into structured data for UI consumption.
 * Optimized for multi-version release notes interface.
 */

/**
 * Represents a structured release notes document
 */
export interface ReleaseNotesData {
  /** Version number (e.g., "2.1.0") */
  version: string
  /** Release date in YYYY-MM-DD format */
  releaseDate: string
  /** Type of release indicating scope of changes */
  releaseType: 'Major' | 'Minor' | 'Patch'
  /** Parsed sections containing features, fixes, etc. */
  sections: ReleaseSection[]
}

/**
 * Represents a section within release notes
 */
export interface ReleaseSection {
  /** Section identifier for programmatic access */
  type: string
  /** Emoji prefix for visual display */
  emoji: string
  /** Display title of the section */
  title: string
  /** Individual items within this section */
  items: ReleaseItem[]
  /** Feature categories for availability sections */
  categories?: FeatureCategory[]
}

/**
 * Represents an individual item within a release section
 */
export interface ReleaseItem {
  /** Bold title/name of the item */
  name: string
  /** Description of the change or feature */
  description: string
}

/**
 * Represents a feature availability category (Service Center UI vs ARD Web)
 */
export interface FeatureCategory {
  /** Category name */
  name: 'Service Center UI' | 'ARD Web'
  /** Category emoji/icon */
  emoji: string
  /** Features within this category */
  features: FeatureItem[]
}

/**
 * Represents an individual feature item with availability info
 */
export interface FeatureItem {
  /** Feature name */
  name: string
  /** Feature description */
  description: string
  /** Status icon (✅, 🔗, etc.) */
  icon: string
  /** Availability type */
  availability: 'available' | 'redirect'
  /** Redirect URL for ARD Web features */
  redirectUrl?: string
}

/**
 * Extended section type for feature availability
 */
export interface FeatureAvailabilitySection extends Omit<ReleaseSection, 'items'> {
  type: 'featureAvailability'
  categories: FeatureCategory[]
}

/**
 * Maximum file size for security (1MB)
 */
const MAX_FILE_SIZE = 1024 * 1024

/**
 * Parses markdown release notes content into structured data
 * @param markdownContent - The raw markdown content to parse
 * @returns Parsed and validated release notes data
 * @throws Error if content is invalid or cannot be parsed
 */
export function parseReleaseNotes(markdownContent: string): ReleaseNotesData {
  try {
    validateInput(markdownContent)
    
    const lines = markdownContent.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    
    const metadata = extractMetadata(lines)
    const sections = parseSections(lines)
    
    return {
      version: metadata.version,
      releaseDate: metadata.releaseDate,
      releaseType: metadata.releaseType,
      sections
    }
    
  } catch (error) {
    throw new Error(`Failed to parse release notes: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Fetches release notes from a URL (for browser environments)
 * @param url - URL to the markdown file
 * @returns Promise with parsed release notes data
 */
export async function fetchReleaseNotes(url: string): Promise<ReleaseNotesData> {
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const content = await response.text()
    return parseReleaseNotes(content)
  } catch (error) {
    throw new Error(`Failed to fetch release notes: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Fetches multiple release notes versions (for version tabs UI)
 * @param baseUrl - Base URL to the releases directory (e.g., "/docs/releases")
 * @param versions - Array of versions to fetch (e.g., ["2.1.0", "2.0.0"])
 * @returns Promise with array of parsed release notes data
 */
export async function fetchMultipleReleaseNotes(
  baseUrl: string,
  versions: string[]
): Promise<ReleaseNotesData[]> {
  try {
    const fetchPromises = versions.map(async (version) => {
      const url = `${baseUrl}/v${version}.md`
      try {
        return await fetchReleaseNotes(url)
      } catch (error) {
        console.warn(`Failed to fetch release notes for version ${version}:`, error)
        return null
      }
    })
    
    const results = await Promise.all(fetchPromises)
    
    return results
      .filter((notes): notes is ReleaseNotesData => notes !== null)
      .sort((a, b) => compareVersions(b.version, a.version)) // Newest first
    
  } catch (error) {
    throw new Error(`Failed to fetch release notes: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Validates input content for security and basic format requirements
 */
function validateInput(content: string): void {
  if (!content || typeof content !== 'string') {
    throw new Error('Release notes content must be a non-empty string')
  }
  
  if (content.length > MAX_FILE_SIZE) {
    throw new Error(`Content exceeds maximum size of ${MAX_FILE_SIZE} bytes`)
  }
  
  if (!content.includes('# Release Notes')) {
    throw new Error('Content does not appear to be valid release notes (missing main heading)')
  }
}

/**
 * Extracts version, date, and type metadata from release notes header
 */
function extractMetadata(lines: string[]): {
  version: string
  releaseDate: string
  releaseType: 'Major' | 'Minor' | 'Patch'
} {
  const titleLine = lines.find(line => line.startsWith('# Release Notes'))
  if (!titleLine) {
    throw new Error('Could not find release notes title')
  }
  
  const versionMatch = titleLine.match(/Version\s+(\d+\.\d+\.\d+)/)
  if (!versionMatch) {
    throw new Error('Could not extract version from title')
  }
  const version = versionMatch[1]
  
  const dateLine = lines.find(line => line.startsWith('**Release Date:**'))
  const dateMatch = dateLine?.match(/\*\*Release Date:\*\*\s+(\d{4}-\d{2}-\d{2})/)
  if (!dateMatch) {
    throw new Error('Could not find or parse release date')
  }
  const releaseDate = dateMatch[1]
  
  const typeLine = lines.find(line => line.startsWith('**Release Type:**'))
  const typeMatch = typeLine?.match(/\*\*Release Type:\*\*\s+(Major|Minor|Patch)/)
  if (!typeMatch) {
    throw new Error('Could not find or parse release type')
  }
  const releaseType = typeMatch[1] as 'Major' | 'Minor' | 'Patch'
  
  return { version, releaseDate, releaseType }
}

/**
 * Parses sections and their content from the markdown lines
 */
function parseSections(lines: string[]): ReleaseSection[] {
  const sections: ReleaseSection[] = []
  let currentSection: ReleaseSection | null = null
  let currentCategory: FeatureCategory | null = null
  let inFeatureAvailability = false
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    
    if (line.startsWith('## ')) {
      // Save previous section
      if (currentSection) {
        if (inFeatureAvailability && currentCategory) {
          if (!currentSection.categories) currentSection.categories = []
          currentSection.categories.push(currentCategory)
        }
        sections.push(currentSection)
      }
      
      const sectionHeader = line.substring(3).trim()
      const { emoji, title, type } = parseSectionHeader(sectionHeader)
      
      // Check if this is a feature availability section
      inFeatureAvailability = type === 'featureAvailability' || title.toLowerCase().includes('feature availability')
      
      currentSection = { type, emoji, title, items: [] }
      if (inFeatureAvailability) {
        currentSection.categories = []
      }
      currentCategory = null
    }
    else if (line.startsWith('### ') && inFeatureAvailability && currentSection) {
      // Save previous category
      if (currentCategory) {
        if (!currentSection.categories) currentSection.categories = []
        currentSection.categories.push(currentCategory)
      }
      
      // Parse feature category (Service Center UI or ARD Web)
      const categoryName = line.substring(4).trim()
      const emoji = getCategoryEmoji(categoryName)
      
      currentCategory = {
        name: categoryName as 'Service Center UI' | 'ARD Web',
        emoji,
        features: []
      }
    }
    else if (line.startsWith('- ') && currentSection) {
      if (inFeatureAvailability && currentCategory) {
        // Parse feature item for availability section
        const featureItem = parseFeatureItem(line)
        if (featureItem) {
          currentCategory.features.push(featureItem)
        }
      } else {
        // Regular release item
        const item = parseListItem(line)
        if (item) {
          currentSection.items.push(item)
        }
      }
    }
  }
  
  // Handle final section
  if (currentSection) {
    if (inFeatureAvailability && currentCategory) {
      if (!currentSection.categories) currentSection.categories = []
      currentSection.categories.push(currentCategory)
    }
    sections.push(currentSection)
  }
  
  return sections
}

/**
 * Gets the appropriate emoji for feature categories
 */
function getCategoryEmoji(categoryName: string): string {
  if (categoryName.toLowerCase().includes('service center')) {
    return '🏢'
  }
  if (categoryName.toLowerCase().includes('ard web')) {
    return '🌐'  
  }
  return '📋'
}

/**
 * Parses feature items with availability information
 */
function parseFeatureItem(line: string): FeatureItem | null {
  const content = line.substring(2).trim()
  
  // Look for pattern: **[icon] Name**: Description
  const featureMatch = content.match(/^\*\*([^*]+)\*\*:\s*(.+)$/);
  if (featureMatch) {
    const nameWithIcon = featureMatch[1].trim()
    const description = featureMatch[2].trim()
    
    // Extract icon and name
    const iconMatch = nameWithIcon.match(/^(✅|🔗|[\u{1F000}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])\s*(.+)$/u)
    
    let icon = '•'
    let name = nameWithIcon
    let availability: 'available' | 'redirect' = 'available'
    
    if (iconMatch) {
      icon = iconMatch[1]
      name = iconMatch[2].trim()
      
      // Determine availability based on icon
      if (icon === '🔗' || description.toLowerCase().includes('redirect')) {
        availability = 'redirect'
      }
    }
    
    return {
      name,
      description,
      icon,
      availability,
      redirectUrl: availability === 'redirect' ? '#ard-web' : undefined
    }
  }
  
  return null
}

/**
 * Extracts emoji and title from section header
 */
function parseSectionHeader(sectionHeader: string): {
  emoji: string
  title: string
  type: string
} {
  const emojiMatch = sectionHeader.match(/^([\u{1F000}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])\s*(.+)$/u)
  
  if (emojiMatch) {
    const emoji = emojiMatch[1]
    const title = emojiMatch[2].trim()
    const type = generateSectionType(title)
    return { emoji, title, type }
  }
  
  return {
    emoji: '📄',
    title: sectionHeader,
    type: generateSectionType(sectionHeader)
  }
}

/**
 * Generates a camelCase type from section title
 */
function generateSectionType(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+(.)/g, (_, char) => char.toUpperCase())
    .replace(/^(.)/, (_, char) => char.toLowerCase())
}

/**
 * Parses individual list items from markdown bullet points
 */
function parseListItem(line: string): ReleaseItem | null {
  const content = line.substring(2).trim()
  
  const boldMatch = content.match(/^\*\*([^*]+)\*\*:\s*(.+)$/)
  if (boldMatch) {
    return {
      name: boldMatch[1].trim(),
      description: boldMatch[2].trim()
    }
  }
  
  return {
    name: 'General',
    description: content
  }
}

/**
 * Fetches all available release note versions from static index file
 * @returns Promise with array of version strings
 */
export async function fetchAvailableVersions(): Promise<string[]> {
  try {
    const response = await fetch('/releases/index.json')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    return data.versions || []
  } catch (error) {
    console.error('Failed to fetch available versions:', error)
    return []
  }
}

/**
 * Fetches all available release notes automatically
 * @param baseUrl - Base URL for fetching release notes
 * @returns Promise with array of parsed release notes data
 */
export async function fetchAllAvailableReleaseNotes(
  baseUrl: string = '/releases'
): Promise<ReleaseNotesData[]> {
  try {
    // First, get all available versions
    const versions = await fetchAvailableVersions()
    
    if (versions.length === 0) {
      console.warn('No release note versions found')
      return []
    }
    
    // Then fetch the release notes for all versions
    return await fetchMultipleReleaseNotes(baseUrl, versions)
    
  } catch (error) {
    throw new Error(`Failed to fetch release notes: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Compares two version strings for sorting
 */
function compareVersions(versionA: string, versionB: string): number {
  const parseVersion = (version: string) => 
    version.split('.').map(num => parseInt(num, 10))
  
  const [majorA, minorA, patchA] = parseVersion(versionA)
  const [majorB, minorB, patchB] = parseVersion(versionB)
  
  if (majorA !== majorB) return majorA - majorB
  if (minorA !== minorB) return minorA - minorB
  return patchA - patchB
}