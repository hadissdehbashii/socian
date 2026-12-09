# Cursor agent skills

Project-level [Agent Skills](https://cursor.com/docs/context/skills) for Cursor, installed from:

- [anthropics/skills](https://github.com/anthropics/skills) (20 skills, including `frontend-design`)
- [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) (9 skills, including `web-design-guidelines`)
- [emilkowalski/skills](https://github.com/emilkowalski/skills) (22 skills, including `emil-design-eng`)

Cursor loads them from `.agents/skills/`. They apply to this repo for everyone who clones it.

## Use in Cursor

1. Open this folder in Cursor.
2. Start a **new** Agent chat.
3. Type `/` and pick a skill, or ask in plain language (Agent can attach a matching skill on its own).

Examples:

- `/frontend-design` — distinctive UI direction
- `/web-design-guidelines` — accessibility and interface review
- `/emil-design-eng` — component polish and interaction details

Check **Customize → Skills** if a skill does not show up. Reload the window if you just cloned the repo.

## Reinstall or update

From the repo root (Node.js 18+):

```bash
# Restore from skills-lock.json
npx skills install -a cursor -y --copy

# Update to latest from the three sources
npx skills update -y
```

Install everything again from scratch:

```bash
npx skills add anthropics/skills --skill '*' -a cursor -y --copy
npx skills add vercel-labs/agent-skills --skill '*' -a cursor -y --copy
npx skills add emilkowalski/skills --skill '*' -a cursor -y --copy
```

`--skill '*'` selects every skill in the package. `-a cursor` installs for Cursor only (not `--all`, which would also target Claude Code, Codex, and other agents). `--copy` writes real files instead of symlinks so Cloud Agents can read them.

## Installed skills

Run `npx skills list -a cursor` for the current list. Highlights:

| Skill | Source | Use when |
| --- | --- | --- |
| `frontend-design` | Anthropic | Building or restyling UI |
| `web-design-guidelines` | Vercel | Reviewing UI, a11y, UX |
| `vercel-react-best-practices` | Vercel | React / Next.js performance |
| `emil-design-eng` | Emil Kowalski | Component polish and motion taste |
| `animate` | Emil Kowalski | Implementing web animation |
| `review-animations` | Emil Kowalski | Critiquing motion |
