---
applyTo: "**"
description: "Context management workflow for all agents - how to check, use, and update context"
---

# Context Management Workflow

> **Purpose**: Ensure all agents have sufficient context before generating code, and maintain living documentation.

## 🗂️ Centralized Context System

**All context is maintained in `.github/context/` folder** - NOT at component level.

```
.github/context/
├── codebase-overview.context.md     # Architecture, tech stack, navigation
├── components/
│   ├── prime-booking.context.md     # Module overview + ALL component details
│   ├── admin-console.context.md     # Admin module + ALL component details
│   └── common-components.context.md # Shared components + ALL details
├── services/
│   └── services.context.md          # All services with implementation details
└── stores/
    └── global-store.context.md      # State management reference
```

**❌ DO NOT create CONTEXT.md files in src/ folders**
**✅ DO update centralized context files in .github/context/**

## 📍 Context Location Reference

| Need | Location |
|------|----------|
| **Where does this go?** | `.github/context/codebase-overview.context.md` |
| **What components exist?** | `.github/context/components/[module].context.md` |
| **How does component work?** | `.github/context/components/[module].context.md` (component section) |
| **Props, state, services used** | `.github/context/components/[module].context.md` (component section) |
| **Debugging a component** | `.github/context/components/[module].context.md` (debugging section) |
| **Testing a component** | `.github/context/components/[module].context.md` (testing section) |

## 🔄 Mandatory Context Check Workflow

### BEFORE Any Implementation

```
┌─────────────────────────────────────────────────────────────┐
│                  1. IDENTIFY SCOPE                          │
│  What module/component/service is being worked on?          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│           2. CHECK TIER 1 (Overview)                        │
│  - .github/context/codebase-overview.context.md             │
│  - .github/context/components/[module].context.md           │
│  - Read global-store.context.md if state involved           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  3. EVALUATE CONTEXT                        │
│  Is the context sufficient for this task?                   │
│  ├─ YES → Proceed with implementation                       │
│  └─ NO  → Go to step 4                                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  4. GATHER MISSING CONTEXT                  │
│  - Search codebase for relevant patterns                    │
│  - Read actual source files for details                     │
│  - Identify dependencies and relationships                  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  5. UPDATE CONTEXT FILES                    │
│  Add discovered information to relevant context files       │
│  Include: file paths, interfaces, patterns, relationships   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  6. PROCEED WITH TASK                       │
│  Now implement with full context awareness                  │
└─────────────────────────────────────────────────────────────┘
```

## 📋 Context Check Checklist

Before implementing any feature, verify you know:

### For Components
- [ ] What module does this belong to? (`prime-booking` or `admin-console` or `common`)
- [ ] What existing components can be reused?
- [ ] What hooks are already available?
- [ ] What global store keys are relevant?

## 🔄 Context Update Workflow (Post-Implementation)

**After implementing a feature, the developer MUST handoff to Context Manager:**

```
┌─────────────────────────────────────────────────────────────┐
│            DEVELOPER COMPLETES IMPLEMENTATION               │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              HANDOFF TO CONTEXT MANAGER                     │
│  "Update context for [feature/component] I just created"    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│           CONTEXT MANAGER PREPARES UPDATE                   │
│  - Analyzes new/modified files                              │
│  - Updates .github/context/components/[module].context.md   │
│  - Updates related context files (services, stores)         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              DEVELOPER APPROVAL REQUIRED                    │
│  Context Manager presents changes for developer approval    │
│  ├─ APPROVED → Context files updated                        │
│  └─ REJECTED → Context Manager revises                      │
└─────────────────────────────────────────────────────────────┘
```
- [ ] What services will be called?

### For Services
- [ ] Does a service for this already exist?
- [ ] What is the API route pattern?
- [ ] What types/interfaces exist?
- [ ] How do similar services handle errors?

### For State Changes
- [ ] Is this local state or global state?
- [ ] What store keys/actions already exist?
- [ ] How do other components access this state?
- [ ] What side effects should trigger?

## 🚨 Context Gap Detection

If you encounter ANY of these, context is insufficient:

1. **"I'm not sure where to put this"** → Read `codebase-overview.context.md`
2. **"I don't know what components exist"** → Read module context file
3. **"I need to call an API"** → Read `services.context.md`
4. **"I need to share state"** → Read `global-store.context.md`
5. **"I don't see this pattern documented"** → Search codebase, then UPDATE context

## 📝 Context Update Protocol

When you discover new patterns or information:

### 1. Identify the Right Context Tier

| Topic | Tier | File |
|-------|------|------|
| New component details | **Tier 2** | `src/[path]/CONTEXT.md` (create in folder) |
| New service details | **Tier 2** | `src/shared/services/[name]/CONTEXT.md` |
| Module overview update | **Tier 1** | `.github/context/components/[module].context.md` |
| New store key/action | **Tier 1** | `.github/context/stores/global-store.context.md` |
| Architecture changes | **Tier 1** | `.github/context/codebase-overview.context.md` |

### 2. For NEW Components - Create Tier 2 CONTEXT.md

When creating a new component, **always create a CONTEXT.md** in its folder:

```
src/modules/[module]/components/[new-component]/
├── [Component].tsx
├── [Component].css.ts
├── index.ts
└── CONTEXT.md              # ← CREATE THIS
```

**Use this template:**
```markdown
# [ComponentName] Context

> **Context Tier**: DETAILED (Tier 2)
> **Parent Context**: [Link to parent CONTEXT.md]
> **Last Updated**: YYYY-MM-DD

## 🎯 Purpose
[Brief description]

## 📁 Folder Structure
[List files with purposes]

## 🔗 Relationships
[Parent/child components, diagram]

## 📊 State Management
| Key | Read/Write | Purpose |
|-----|------------|---------|

## 🔌 Services Used
[List services with methods]

## 🐛 Debugging Guide
| Issue | Check | Solution |
|-------|-------|----------|

## ✅ Testing Checklist
- [ ] [Test case 1]
- [ ] [Test case 2]

## Changelog
| Date | Change | Author |
|------|--------|--------|
```

### 3. Also Update Tier 1 Overview

After creating Tier 2 CONTEXT.md, update Tier 1:
- Add component to inventory in `components/[module].context.md`
- Link to the new CONTEXT.md file

### 4. Add Information Using Standard Format

```markdown
### [ComponentName/ServiceName/etc]
- **Path**: `src/path/to/file.ts`
- **CONTEXT**: `src/path/to/CONTEXT.md` (if exists)
- **Purpose**: [What it does]
- **Props/Params**: [Key inputs]
- **Returns**: [What it returns]
- **Dependencies**: [What it uses]
- **Used By**: [What uses it]
```

### 3. Update Changelog

Always add entry:
```markdown
| YYYY-MM-DD | [What was added/changed] | [Agent Name] |
```

## 🤝 Inter-Agent Context Protocol

### Requesting Context from Context Manager

When an agent needs context it cannot find:

```markdown
CONTEXT_REQUEST:
- Feature/Component: [name]
- Purpose: [what you're trying to do]
- Specific Questions:
  - [Question 1]
  - [Question 2]
```

### Context Response Format

Context Manager will respond with:

```markdown
CONTEXT_RESPONSE:

## Relevant Context Found
[Information from context files]

## Patterns to Follow
[Code patterns from existing codebase]

## Context Confidence: [HIGH/MEDIUM/LOW]

## Context Gaps (if any)
- [List gaps being filled]
```

## 🔍 Quick Context Lookup

### Finding Component Context
1. Check `components/[module].context.md` for component list
2. Look for "Component Inventory" section
3. Find the component by name

### Finding Service Context
1. Check `services/services.context.md`
2. Look for "Service Inventory" section
3. Find by service name or API endpoint

### Finding State Context
1. Check `stores/global-store.context.md`
2. Look for relevant state section (Search, Cart, Booking, etc.)
3. Find the key and its associated actions

## ⚡ Context-First Development

### Good Practice ✅
```
1. Read context
2. Identify existing patterns
3. Reuse components/hooks/services
4. Implement following patterns
5. Update context with new info
```

### Bad Practice ❌
```
1. Start implementing immediately
2. Create duplicate functionality
3. Use different patterns
4. Leave context outdated
```

## 📊 Context Health Indicators

Check context files periodically for:

- **Staleness**: Files not updated in 30+ days
- **Missing Components**: New files in src/ not documented
- **Broken Links**: Referenced files that no longer exist
- **Outdated Patterns**: Documented patterns no longer used

## 🎯 Minimum Context Required

Before ANY code generation, an agent MUST have:

1. ✅ Understood the target module structure
2. ✅ Identified related existing components
3. ✅ Verified state management approach
4. ✅ Confirmed API/service patterns
5. ✅ Noted import conventions

**If ANY of these are unknown, gather context first.**
