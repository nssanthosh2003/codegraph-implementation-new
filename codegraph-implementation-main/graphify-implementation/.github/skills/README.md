# Skills: Project-Specific Methodologies & Templates

This folder contains skills (methodologies, templates, and references) that provide domain-specific knowledge for the SC-UI-ServiceCenterMain Next.js 14 UI project.

## Current Skills

| Skill Folder | Purpose | When to Use |
|--------------|---------|-------------|
| `vanilla-extract/` | CSS-in-JS styling methodology | Creating styles, using design tokens, recipes |
| `component-dev/` | Component creation workflow | Building new React components |
| `zustand-store/` | State management patterns | Working with global Zustand stores |
| `testing/` | React Testing Library methodology | Writing tests, achieving coverage |

## How Skills Work

Skills are referenced in agent prompts using `#skill:skill-name` syntax. When an agent sees this reference, it loads the skill's SKILL.md and applies the methodology.

### Example Usage in Agent Prompts

```markdown
@Next.js UI Developer: Implement the payment confirmation component
- Follow #skill:component-dev for component structure
- Follow #skill:vanilla-extract for styling
```

```markdown
@Test Generator: Create tests for FlightSearchForm
- Follow #skill:testing methodology
- Target >90% coverage
```

## Skill Structure

Each skill follows this structure:

```
skills/
  {skill-name}/
    SKILL.md                    # Main methodology document
    references/                 # Optional: supporting templates
      template-name.md
      patterns.md
```

## How to Add a New Skill

### 1. Create the Skill Folder

```bash
mkdir -p .github/skills/{skill-name}/references
```

### 2. Create SKILL.md

```markdown
---
name: {skill-name}
description: 'Describe what this skill enables and when to use it'
argument-hint: 'Optional: what argument to pass'
---

# {Skill Title}

## Purpose
Describe the purpose and when to use this skill.

## Methodology
Detailed methodology and patterns.

## Templates/References
List files in references/ folder if any.
```

### 3. Reference in Agents

Update agent prompts to use `#skill:{skill-name}` for the new skill.

## Quality Standards for Skills

- **Focused**: Each skill should cover one domain area
- **Actionable**: Provide clear, implementable guidance
- **Consistent**: Follow project conventions and patterns
- **Referenced**: Include links to official documentation where applicable
- **Versioned**: Update skills when project patterns evolve

## Skill-Agent Mapping

| Agent | Primary Skills |
|-------|----------------|
| Next.js UI Developer | `component-dev`, `vanilla-extract`, `zustand-store` |
| Test Generator | `testing` |
| Code Reviewer | All (for validation) |
| Orchestrator | All (for delegation) |

---

> For maintainers: Skills encapsulate domain knowledge to ensure consistent, high-quality implementations across the project. Update skills when new patterns are established or best practices evolve.
