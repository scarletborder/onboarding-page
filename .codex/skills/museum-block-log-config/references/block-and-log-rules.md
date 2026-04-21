# Block And Log Rules

This reference describes how `src/config.tsx` drives the current UI in `src/App.tsx`.

## Files

- Source of truth: `src/config.tsx`
- Block rendering: `Block` component in `src/App.tsx`
- Horizontal camera limit: `maxScroll` in `src/App.tsx`
- Sidebar log rendering: `museumLogs.map(...)` in `src/App.tsx`

## blocksConfig Shape

Each block must satisfy:

```ts
{
  id: string;
  text: string;
  color: string;
  heightRatio: number;
  width: number;
  depth: number;
  rotation: [number, number, number];
  offset: [number, number, number];
  fontSize: string;
  hoverHtml: React.ReactNode;
  callback: () => void;
}
```

## How Block Fields Affect The UI

- `id`: React key and stable identifier. Keep unique.
- `text`: Main vertical label shown on the front face.
- `color`: Base block color. In the current app, this is overridden per theme at render time when a theme palette entry exists, so the stored value is a fallback.
- `heightRatio`: Multiplied by `13.2` to get actual height. Larger values create taller blocks.
- `width` / `depth`: Physical 3D size of the box.
- `rotation`: Entire block group rotation. Current scene uses the same yaw for every block.
- `offset`: Block group position. In practice, `offset[0]` determines left-to-right order.
- `fontSize`: Applied to the vertical title overlay.
- `hoverHtml`: Hover/focus content shown in a small fixed-width info card.
- `callback`: Click handler for the block.

## Current Layout Pattern

The existing content follows these conventions:

- All blocks use `width: 6`.
- All blocks use `depth: 2`.
- All blocks use `rotation: [0, Math.PI / 6, 0]`.
- All blocks use `offset[1] = 0` and `offset[2] = 0`.
- Block positions advance by 8 on the x-axis: `0, 8, 16, 24, 32, 40`.
- `fontSize` is currently `1.6rem` for every block.
- Hover cards follow a simple pattern:

```tsx
<div>
  <h3 className="font-bold mb-1">標題</h3>
  <p className="text-sm">一句簡短介紹。</p>
</div>
```

## Safe Defaults For New Blocks

When adding a normal block without a redesign request:

- Reuse `width: 6`
- Reuse `depth: 2`
- Reuse `rotation: [0, Math.PI / 6, 0]`
- Reuse `offset[1]: 0`
- Reuse `offset[2]: 0`
- Place the new block at the end with `offset[0] = previous offset[0] + 8`
- Reuse `fontSize: '1.6rem'`
- Match the existing `hoverHtml` structure
- Use a placeholder `callback` if no destination is provided

## Interaction Constraints

- `maxScroll` is computed from the largest `offset[0]` plus `10`. Adding a farther-right block automatically increases scroll range.
- Blocks are rendered in array order. If visual order and x positions disagree, the code still works, but maintenance becomes confusing. Keep them aligned.
- The title overlay position depends on `width`, `depth`, and `heightRatio`, so unusual sizing can affect readability.

## museumLogs Shape

Each log item currently follows:

```ts
{
  id: number;
  date: string;
  content: string;
}
```

## How Log Fields Affect The UI

- `id`: React key. Keep unique.
- `date`: Rendered as a muted small line above the content. Use ISO `YYYY-MM-DD`.
- `content`: Plain text body. Keep concise because the sidebar is narrow.

## Current Log Pattern

- Newest entries appear first.
- Each item is a one-sentence update.
- The sidebar does not parse Markdown or HTML, so keep `content` as plain text.

## Editing Examples

### Add A Block

1. Duplicate the nearest existing block object.
2. Update `id`, `text`, `heightRatio`, copy, and fallback `color`.
3. Set `offset[0]` to the next slot on the 8-unit grid.
4. Keep shared geometry fields unless the user asks for a custom shape.

### Add A Log

1. Insert a new object near the top if it is the newest item.
2. Give it a unique numeric `id`.
3. Use `YYYY-MM-DD`.
4. Keep `content` to one short sentence.
