---
name: museum-block-log-config
description: Configure and edit the repository-local museum navigation content in `src/config.tsx`, especially `blocksConfig` for 3D blocks and `museumLogs` for the sidebar timeline. Use when Codex needs to add, remove, reorder, rewrite, or validate block/log entries in this repo, or explain how these two data structures should be authored to match the current UI behavior in `src/App.tsx`.
---

# Museum Block Log Config

Edit content only in `src/config.tsx` unless the user explicitly asks to change rendering behavior.

## Workflow

1. Read `src/config.tsx` and the `blocksConfig` / `museumLogs` usages in `src/App.tsx`.
2. Treat this skill as repo-scoped. Do not generalize to other projects.
3. For block changes, preserve the current scene layout rules unless the user asks to redesign the scene.
4. For log changes, preserve the current sidebar list shape and display order unless the user asks otherwise.
5. After edits, run `npm run lint`.

## Block Rules

Use [`references/block-and-log-rules.md`](./references/block-and-log-rules.md) for the full field guide and layout conventions.

Apply these repo-specific rules when editing `blocksConfig`:

- Keep each block object compatible with `BlockConfig`.
- Keep `id` unique, short, and stable.
- Keep `text` as the vertical title rendered on the block face.
- Keep `rotation` aligned with the current scene unless the user asks for a different angle. The existing pattern is `[0, Math.PI / 6, 0]`.
- Keep `offset[0]` increasing from left to right. The current layout uses 8-unit spacing.
- Keep `offset[1]` and `offset[2]` at `0` unless the user explicitly wants a different depth or height placement.
- Keep `width` and `depth` consistent with neighboring blocks unless the user asks for special sizing.
- Keep `heightRatio` in a visually reasonable range relative to the current max-height logic in `src/App.tsx`.
- Keep `hoverHtml` concise: title plus short description works best with the current hover card.
- Keep `callback` lightweight. Follow the current placeholder pattern unless navigation behavior is also being implemented.

## Log Rules

Apply these repo-specific rules when editing `museumLogs`:

- Keep each log item shaped like `{ id, date, content }`.
- Keep `id` unique.
- Use ISO date format: `YYYY-MM-DD`.
- Write `content` as a single concise sentence or short statement because the sidebar renders plain text.
- Keep the list ordered intentionally. The current repo shows newer entries first.

## Editing Guidance

- If the user asks to add a new block, update `blocksConfig` and choose the `offset[0]` position so horizontal scrolling still reaches the new last item.
- If the user asks to reorder blocks, adjust object order and `offset[0]` together.
- If the user asks only to rewrite copy, avoid changing geometry fields.
- If the user asks only to add a log, avoid touching block data.
- If a request conflicts with current rendering assumptions in `src/App.tsx`, say so and either adapt the data conservatively or update rendering only if requested.

## References

- Read [`references/block-and-log-rules.md`](./references/block-and-log-rules.md) when you need the exact field meanings, layout heuristics, or examples.
