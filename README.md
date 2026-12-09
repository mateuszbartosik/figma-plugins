# figma-plugins

Figma plugins I built to scratch my own itch — hopefully useful to others too.

## Plugins

### [`component-docs`](./component-docs)

Generates a documentation frame directly on the canvas from an existing component's properties and variants. Select any **Component** or **Component Set**, choose what to include, and the plugin builds a structured frame with:

- **Properties table** — all component properties with type tags (Variant, Boolean, Text, Instance) and their options or default values
- **Variant previews** — live instances of every variant laid out in a wrap grid
- **Description** — starts from the component's own description; text you edit in the frame is kept when you update

The frame is 560 px wide, or as wide as the widest variant when it shows variant previews.

Run the plugin again on a documented component, or on its frame, to update the frame in place. The link is stored as shared plugin data in the `componentdocs` namespace: `docId` on the component, `sourceId` on the frame. A duplicated frame keeps that data but doesn't count as linked, because both sides have to point at each other.

**Scripts and agents.** `npm run build` also writes `dist/headless.js`, the same generator without the panel. Paste it into code that runs in Figma, such as the Figma MCP's `use_figma`, and call it:

```js
// contents of dist/headless.js, then:
const result = await componentDocs.generateDocs('12:34', { includeProps: true, includeVariants: false, includeNotes: true });
// result: { mode: 'generate' | 'update', docId, propCount, variantCount }
```

`componentDocs.docFor(component)` and `componentDocs.sourceFor(frame)` return the linked frame or component, or `null`.

### [`variable-auditor`](./variable-auditor)

Published as **VAR — Variables Audit & Replace**. Audits variable hygiene in a file. Scans for four categories of issues:

1. **Unused variables** — variables bound to no layers
2. **Broken references** — layers bound to a deleted variable
3. **Unlinked library variables** — layers bound to variables from libraries not enabled in the current file (requires `teamlibrary` permission)
4. **Hardcoded values** — colors (including gradient stops and shadow effects), corner radius, stroke weight, auto-layout spacing, and typography not bound to a variable

Run scans on demand, scoped to the current selection, page, or whole document. Configure which checks to run in per-property **Settings**. Results group identical values together (e.g. `#FFFFFF · 14 layers`) for manageable browsing in large files.

For each result, you can:

- **Navigate** to any layer on canvas and highlight it
- **Step through** results with prev/next buttons
- **Select all** matching instances on canvas at once
- **Replace** hardcoded values with matching variables (exact matches suggested first; library variable candidates ranked by proximity)
- **Delete** unused variables with one-click confirmation or bulk delete
- **Detach** broken references (one click per item)

See [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) for third-party assets embedded in the plugin UI.

**Note:** The `manifest.json` `id` value is a development placeholder. Figma assigns the real plugin id on first publish.

## Installation

Each plugin is loaded locally via Figma's developer mode — no Figma Community listing required.

1. Clone the repo
   ```bash
   git clone https://github.com/mateuszbartosik/figma-plugins.git
   ```
2. Open the plugin folder and install dependencies
   ```bash
   cd component-docs
   npm install
   npm run build
   ```
3. In Figma, go to **Plugins → Development → Import plugin from manifest** and select the `manifest.json` inside the plugin folder.

