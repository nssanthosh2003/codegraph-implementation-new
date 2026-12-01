# Release Notes Standard

## Overview
This document defines the standard markdown format for release notes that will be displayed in the ServiceCenter UI. Each release notes file should follow this structure for consistent parsing and display.

## File Naming Convention
- Use semantic versioning: `vX.Y.Z.md` (e.g., `v2.1.0.md`, `v1.0.5.md`)
- Place files in `/docs/releases/` directory
- Use lowercase for consistency

## Markdown Structure

### Template Structure
```markdown
# Release Notes - Version X.Y.Z
**Release Date:** YYYY-MM-DD  
**Release Type:** Major | Minor | Patch  

## 🚀 New Features
- **Feature Name**: Brief description of the feature and its benefits
- **Another Feature**: Description with any important details

## 🔧 Improvements  
- **Performance**: Description of performance improvements
- **UI/UX**: Description of user interface enhancements
- **Security**: Security-related improvements

## 🐛 Bug Fixes
- **Component/Area**: Description of the bug that was fixed
- **Critical Fix**: Description of critical issues resolved

## ⚠️ Breaking Changes
- **API Changes**: Description of any breaking API changes
- **Configuration**: Changes to configuration requirements
- **Dependencies**: Updated dependencies that may affect users

## 📋 Technical Details
- **Database Changes**: Any database schema changes
- **Infrastructure**: Infrastructure or deployment changes
- **Dependencies**: Updated package versions

## 🔄 Migration Guide
- **Step 1**: Instructions for migrating from previous version
- **Step 2**: Additional migration steps if needed

## 📖 Documentation Updates
- **New Docs**: Links to new documentation
- **Updated Guides**: Updated user guides or API docs

## 🙏 Acknowledgments
- **Contributors**: Special thanks to contributors
- **Community**: Community feedback incorporated
```

## Formatting Guidelines

### Icons/Emojis for Sections
- 🚀 New Features
- 🔧 Improvements  
- 🐛 Bug Fixes
- ⚠️ Breaking Changes
- 📋 Technical Details
- 🔄 Migration Guide
- 📖 Documentation Updates
- 🙏 Acknowledgments

### Content Guidelines

#### Feature Descriptions
- Start with bold feature name
- Include brief, user-focused description
- Mention key benefits or use cases

#### Bug Fix Format
- Include the component/area affected
- Describe the issue that was resolved
- Keep technical jargon minimal

#### Breaking Changes
- Clearly mark all breaking changes
- Provide migration instructions
- Include version compatibility information

### UI Display Considerations

#### Headings
- `#` (h1): Main title with version
- `##` (h2): Major sections (Features, Fixes, etc.)
- `###` (h3): Sub-sections if needed
- Use consistent emoji prefixes for easy visual parsing

#### Lists
- Use `-` for unordered lists
- Use bold for item names: `**Item Name**: Description`
- Keep descriptions concise but informative

#### Metadata
- Include release date and type at the top
- Use consistent date format: YYYY-MM-DD
- Specify release type for automatic categorization

## Example Usage in UI

The UI can parse these files by:
1. Reading the h1 for version number
2. Parsing h2 sections for different categories
3. Extracting bullet points within each section
4. Displaying metadata from the top of the file

## File Organization
```
docs/releases/
├── release-notes-standard.md (this file)
├── v2.1.0.md
├── v2.0.5.md
├── v2.0.0.md
└── v1.9.8.md
```

## Best Practices
- Keep release notes user-focused
- Use clear, non-technical language where possible
- Include visual indicators (emojis) for quick scanning
- Provide migration guidance for breaking changes
- Link to detailed documentation when needed
- Review for grammar and clarity before publishing