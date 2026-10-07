# Claude to Codex settings migration

Claude project guidance is merged into `AGENTS.md`; Claude skills and commands are copied to `.agents/skills/` as Codex skills. Claude project files remain under `.claude/` for reference; Codex copies are stored separately.

## Settings mapped

- `defaultMode: bypassPermissions` maps to `approval_policy = "never"`; Codex still confines writes to its `workspace-write` sandbox. This is the closest project-level behavior, not an identical permission model.
- Command denials are represented in `.codex/rules/project.rules` where Codex command rules apply. The project instructions in `AGENTS.md` retain the `.env*` read prohibition and the `pnpm dev` / `pnpm start` restriction.
- `plansDirectory: ./docs/plans` is carried forward as the project plan location. Claude’s allowed shell/web network access is represented by `sandbox_workspace_write.network_access = true`.
- Empty Claude hooks require no migration.

## Requires local Codex setup

The Claude settings only list MCP server names (`context7`, `sequential-thinking`, `serena`, `filesystem`, `next-devtools`, `chrome-devtools`); no server launch commands or URLs exist in the repository, so Codex MCP entries cannot be constructed from these names alone. The Claude Figma plugin flag also does not provide a Codex plugin identifier or connection. Configure those through the local Codex MCP/plugin setup if needed.
