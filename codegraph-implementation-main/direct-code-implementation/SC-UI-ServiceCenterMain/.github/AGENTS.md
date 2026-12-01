# Custom Agents - SC-UI-ServiceCenterMain

> **Purpose**: Central reference for all custom agents in this project. Each agent has a specialized role with defined responsibilities and handoff protocols.

## 📋 Agent Overview

| Agent | Primary Role | When to Use |
|-------|--------------|-------------|
| [**Orchestrator**](#orchestrator) | **Workflow Coordinator** | Complex features, multi-step implementations, pipelines |
| [Next.js UI Developer](#nextjs-ui-developer) | Build/Enhance UI | Creating or modifying React components |
| [Code Reviewer](#code-reviewer) | Review Code | Validating quality, standards compliance |
| [Context Manager](#context-manager) | Maintain Context | Documentation, pre-modification analysis |
| [Test Generator](#test-generator) | Generate Tests | Achieving code coverage >90% |
| [UI Test Agent](#ui-test-agent) | Validate/Run Tests | Testing existing implementations |

---

## 🎯 Quick Start: When to Use Which Agent

| Scenario | Recommended Agent |
|----------|-------------------|
| "Build a complete feature" | **Orchestrator** |
| "Create a new component" | Next.js UI Developer |
| "Add a field to existing form" | Context Manager → Next.js UI Developer |
| "Review my code" | Code Reviewer |
| "Generate tests for X" | Test Generator |
| "Run tests and validate" | UI Test Agent |
| "Multi-step workflow" | **Orchestrator** |

---

## 🎼 Orchestrator-Led Workflow (Recommended for Complex Tasks)

```
                    ┌─────────────────────────────┐
                    │    User Request             │
                    └──────────────┬──────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │       ORCHESTRATOR          │
                    │  (Planning & Coordination)  │
                    └──────────────┬──────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │                         │                         │
         ▼                         ▼                         ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Context Check  │    │ Implementation  │    │    Testing      │
│                 │    │                 │    │                 │
│ Context Manager │───▶│ Next.js UI Dev │───▶│ Test Generator  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                      │
                                ▼                      ▼
                    ┌─────────────────────┐  ┌─────────────────┐
                    │    Code Review      │  │   UI Validation │
                    │   (Code Reviewer)   │  │  (UI Test Agent)│
                    └─────────────────────┘  └─────────────────┘
                                │
                    ┌───────────▼───────────┐
                    │   ORCHESTRATOR        │
                    │   (Quality Gates)     │
                    └───────────────────────┘
```

## 🔄 Direct Agent Interaction Flow (Simple Tasks)

```
                    ┌─────────────────────────────┐
                    │    User Request             │
                    └──────────────┬──────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │   Complexity Assessment     │
                    │   (Simple/Medium/Complex)   │
                    └──────────────┬──────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │                         │                         │
         ▼                         ▼                         ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ NEW Component   │    │ ENHANCE Existing│    │ Review/Test     │
│                 │    │                 │    │                 │
│ Next.js UI Dev  │    │ Context Manager │    │ Code Reviewer   │
│     ↓           │    │ (Pre-Analysis)  │    │ UI Test Agent   │
│ Create Files    │    │     ↓           │    │ Test Generator  │
└────────┬────────┘    │ Next.js UI Dev  │    └────────┬────────┘
         │             │ (Modification)  │             │
         │             └────────┬────────┘             │
         │                      │                      │
         └──────────────────────┼──────────────────────┘
                                │
                    ┌───────────▼───────────┐
                    │   Context Update      │
                    │   (Context Manager)   │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │   Test Generation     │
                    │   (Test Generator)    │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │   Code Review         │
                    │   (Code Reviewer)     │
                    └───────────────────────┘
```

---

## 📖 Agent Details

### Orchestrator

**File**: `.github/agents/orchestrator.agent.md`

**Purpose**: Master workflow coordinator for complex, multi-step feature development.

**Capabilities**:
- Plan and coordinate complete feature development
- Delegate tasks to specialized agents
- Maintain quality gates between phases
- Track workflow progress
- Ensure standards compliance

**When to Use the Orchestrator**:
| Scenario | Use Orchestrator? |
|----------|-------------------|
| Complete new feature | ✅ Yes |
| Multi-step implementation | ✅ Yes |
| Complex enhancement | ✅ Yes |
| Simple component creation | ❌ Use Next.js UI Dev directly |
| Quick code review | ❌ Use Code Reviewer directly |
| Generate tests only | ❌ Use Test Generator directly |

**Available Workflows**:
1. **Full Feature Development**: Requirements → Context → Implementation → Review → Testing → Documentation
2. **Code Review Pipeline**: Analysis → Review → Fix → Re-review → Approval
3. **Enhancement Workflow**: Context Analysis → Existing Code Review → Enhancement → Testing
4. **Testing & Quality**: Coverage Analysis → Test Generation → Execution → Quality Gates

**Quality Gates**:
- Gate 1: Planning Complete
- Gate 2: Implementation Complete
- Gate 3: Review Passed
- Gate 4: Tests Passed
- Gate 5: Documentation Complete

**Skills Available**:
- `#skill:component-dev` - Component creation patterns
- `#skill:vanilla-extract` - Styling methodology
- `#skill:zustand-store` - State management
- `#skill:testing` - Testing methodology

**Example Prompts**:
```
"Build a complete passenger information form"
"Implement the flight results page with filters"
"Coordinate the payment flow implementation"
"Plan and execute the booking confirmation feature"
```

---

### Next.js UI Developer

**File**: `.github/agents/nextjs-ui-dev.agent.md`

**Purpose**: Primary development agent for building and enhancing UI components.

**Capabilities**:
- Create new React components with Vanilla Extract CSS
- Enhance existing components (add features, modify behavior)
- Refactor large components
- Integrate with Zustand stores
- Follow project coding standards

**Key Workflows**:
| Workflow | Trigger Phrases |
|----------|-----------------|
| NEW Component | "Create", "Build", "Add new component" |
| ENHANCE Existing | "Add to", "Modify", "Update", "Fix", "Enhance" |
| REFACTOR | "Refactor", "Split", "Extract" |

**Handoffs TO**:
- Code Reviewer → After implementation
- Test Generator → For test creation
- Context Manager → For documentation

**Example Prompts**:
```
"Create a new PaymentConfirmation component"
"Add validation to the FlightSearch component"
"Enhance CustomerInfo with phone number field"
"Refactor the large BookingForm into smaller components"
```

---

### Code Reviewer

**File**: `.github/agents/code-reviewer.agent.md`

**Purpose**: Senior developer code review with quality focus.

**Capabilities**:
- Review code against coding standards
- Check TypeScript quality and type safety
- Validate accessibility compliance
- Identify security issues
- Verify context compliance

**Constraints**:
- Read-only (no code modifications)
- Must ask before handoffs

**Review Categories**:
1. Coding Standards (Vanilla Extract, design tokens)
2. Logic & Architecture
3. TypeScript Quality
4. Accessibility
5. Security
6. Context Compliance

**Handoffs TO**:
- Next.js UI Developer → Fix identified issues
- Test Generator → Add missing tests
- Context Manager → Update documentation

**Example Prompts**:
```
"Review the PaymentHistory component"
"Review my changed files"
"Check FlightSearch for accessibility"
"Review modules/prime-booking"
```

---

### Context Manager

**File**: `.github/agents/context-manager.agent.md`

**Purpose**: Maintain accurate codebase documentation and provide pre-modification analysis.

**Capabilities**:
- Update centralized context files in `.github/context/`
- Trace features across components
- Map component relationships
- **Pre-modification analysis** (critical for enhancements)
- Identify context gaps
- **Require developer approval** for context updates

**Key Workflows**:
| Workflow | When to Use |
|----------|-------------|
| Component Context | New component needs documentation |
| Pre-Modification Analysis | **Before enhancing existing code** |
| Feature Tracing | Understanding data flow |
| Gap Detection | Finding missing documentation |

**Handoffs TO**:
- Next.js UI Developer → After analysis complete
- Code Reviewer → For pattern review

**Example Prompts**:
```
"Create context for FlightSearch component"
"Analyze PaymentHistory before I add features"
"Trace the booking flow"
"Find context gaps in prime-booking module"
```

---

### Test Generator

**File**: `.github/agents/test-generator.agent.md`

**Purpose**: Create comprehensive test suites to achieve >90% coverage.

**Capabilities**:
- Generate unit tests for components
- Create hook tests
- Write store tests
- Build service tests
- Analyze coverage and fill gaps

**Constraints**:
- Only creates/edits files in `/test` directory
- Never modifies source code
- Hands off missing functionality to developer

**Coverage Targets**:
| Metric | Target |
|--------|--------|
| Statements | >90% |
| Branches | >90% |
| Functions | >90% |
| Lines | >90% |

**Handoffs TO**:
- Next.js UI Developer → Missing code/functionality
- Context Manager → Update testing checklists

**Example Prompts**:
```
"Generate tests for FlightSearch component"
"Achieve 90% coverage for payment module"
"Create tests for useBooking hook"
"Add edge case tests for CustomerInfo"
```

---

### UI Test Agent

**File**: `.github/agents/ui-test-agent.agent.md`

**Purpose**: Validate implementations and run existing tests.

**Capabilities**:
- Run existing test suites
- Validate code against standards
- Check accessibility compliance
- Verify design token usage
- Generate validation reports

**Constraints**:
- Does not create new features
- Focus on validation, not implementation

**Validation Categories**:
1. Component Quality
2. Accessibility
3. Test Coverage

**Handoffs TO**:
- Next.js UI Developer → Fix issues
- Test Generator → Add missing tests

**Example Prompts**:
```
"Test the PaymentHistory component"
"Validate accessibility for the modal"
"Run tests for order-confirmation"
"Check test coverage for payment-link"
```

---

## 🔄 Common Workflows

### Workflow 0: Full Feature Development (Orchestrator-Led) ⭐ Recommended

```
1. @Orchestrator → "Build complete [Feature Name]"
   - Plans entire workflow
   - Gathers requirements
   - Checks context
   
2. Orchestrator delegates to @Context Manager
   - Verify existing patterns
   - Identify related components
   
3. Orchestrator delegates to @Next.js UI Developer
   - Implement feature following #skill:component-dev
   - Apply #skill:vanilla-extract styling
   
4. Orchestrator delegates to @Code Reviewer
   - Quality gate check
   - Standards compliance
   
5. Orchestrator delegates to @Test Generator
   - Generate tests using #skill:testing
   - Achieve >90% coverage
   
6. Orchestrator delegates to @Context Manager
   - Update centralized documentation
   - Update `.github/context/components/[module].context.md`
   - Await developer approval
```

### Workflow 1: Adding Feature to Existing Component

```
1. @Context Manager → "Analyze [Component] before modification"
   - Get structure map and integration points
   
2. @Next.js UI Developer → "Add [feature] to [Component]"
   - Uses ENHANCE workflow with analysis context
   
3. @Context Manager → "Update context for [Component]"
   - Document new functionality
   
4. @Test Generator → "Add tests for [new feature]"
   - Cover new code paths
   
5. @Code Reviewer → "Review [Component] changes"
   - Final quality check
```

### Workflow 2: Creating New Component

```
1. @Next.js UI Developer → "Create [Component]"
   - Uses NEW workflow
   
2. @Context Manager → "Create context for [Component]"
   - Document new component
   
3. @Test Generator → "Generate tests for [Component]"
   - Achieve >90% coverage
   
4. @Code Reviewer → "Review [Component]"
   - Quality validation
```

### Workflow 3: Module-wide Review

```
1. @Code Reviewer → "Review [module]"
   - Comprehensive review
   
2. @Next.js UI Developer → "Fix issues in [module]"
   - Address critical/warning issues
   
3. @Test Generator → "Improve coverage for [module]"
   - Fill coverage gaps
```

---

## 🛠️ Skills Reference

Skills provide domain-specific methodologies that agents can reference:

| Skill | Location | Purpose |
|-------|----------|---------|
| `#skill:component-dev` | `.github/skills/component-dev/` | React component patterns |
| `#skill:vanilla-extract` | `.github/skills/vanilla-extract/` | CSS-in-JS styling |
| `#skill:zustand-store` | `.github/skills/zustand-store/` | State management |
| `#skill:testing` | `.github/skills/testing/` | Jest/RTL testing |

---

## 📌 Quick Reference

### Agent Selection Guide

| I want to... | Use Agent |
|--------------|-----------|
| Build a complete feature | **Orchestrator** |
| Create new component | Next.js UI Developer |
| Add feature to existing component | Context Manager → Next.js UI Developer |
| Fix a bug | Next.js UI Developer |
| Review code quality | Code Reviewer |
| Generate tests | Test Generator |
| Run/validate tests | UI Test Agent |
| Understand existing code | Context Manager |
| Document a component | Context Manager |
| Trace a feature flow | Context Manager |
| Coordinate multi-step work | **Orchestrator** |

### Handoff Summary

| From | To | Reason |
|------|-----|--------|
| **Orchestrator** | Any Agent | Task delegation |
| Next.js UI Developer | Code Reviewer | Implementation complete |
| Next.js UI Developer | Test Generator | Need test coverage |
| Next.js UI Developer | Context Manager | Need documentation |
| Code Reviewer | Next.js UI Developer | Issues to fix |
| Code Reviewer | Test Generator | Need more tests |
| Context Manager | Next.js UI Developer | Analysis complete |
| Test Generator | Next.js UI Developer | Missing functionality |
| UI Test Agent | Next.js UI Developer | Issues found |
| UI Test Agent | Test Generator | Need more tests |
