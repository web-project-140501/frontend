# Project

A Persian, right-to-left online marketplace with three roles: customer, seller and admin.
Phase 1 is this React app with mock data. Phase 2 connects it to a Django API.

- New chat? Read `START.md` first. It says what to read and what to report.
- Spec: `docs/WP-F2026-PROJ.pdf`. It has the final say.
- Tasks of each person: @docs/tasks.md
- Dates, merge times and checkpoints: @docs/schedule.md
- Code and Git rules: @docs/conventions.md
- Branches, merging and conflicts: @docs/workflow.md
- Look and components: @docs/design.md
- Open and closed decisions: @docs/decisions.md

# Before you write code

1. Read the part of the spec that covers the task.
2. Write a short plan in `docs/plans/`: goal, behaviour, edge cases, tests.
3. If the spec is unclear, ask. Do not guess.
4. Check `docs/decisions.md`. Never settle an open item yourself: use its temporary
   value and tell the person you work with.

# Scope

- Build only what the spec and the task ask for.
- Choose the simplest solution that works. No extra layers, options or early abstractions.
- Do not add a library unless the team has agreed.
- Do not change files outside the task.
- Write code that is easy for a reader to understand.

# Check your work

- Run `npm run format`, `npm run lint`, `npm test` and `npm run build`. Report failures honestly.
- Never delete or weaken a test or a lint rule to make a check pass.

A task is done when:

- it matches the spec
- its important behaviour is tested
- its loading, empty and error states work
- it works on a phone and with only a keyboard
- lint, tests and build pass

# Safety

- Ask before deleting files.
- Never commit passwords, keys or `.env` files.
- Never push to `main`, never force push, and never add a `G` tag yourself. A person reviews and merges.
- Do not mention AI tools in commits or pull requests.
