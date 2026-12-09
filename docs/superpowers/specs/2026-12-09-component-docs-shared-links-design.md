# Component Docs — Shared Links, Component Descriptions, Headless Build

**Date:** 2026-12-09
**Plugin:** `component-docs` (Figma plugin), 1.1.0
**Status:** Proposed

## Problem

Docs can only be made from the plugin panel, and the link between a component
and its doc frame lives in the plugin's private plugin data. Scripts and agents
working in a file (for example through the Figma MCP's `use_figma`) can't see
those links, so they redraw documentation frames by hand and copy them between
pages. The copies drift from the components they describe, and a copied frame
carries its original's link.

## Goals

- Any plugin or script can find a component's doc frame, and a doc frame's
  component.
- Scripts build the same doc frames as the panel, from the same code, and the
  panel can update them later.
- A duplicated doc frame never takes its original's place.
- The description starts from the component's own description, so there is
  one text to keep current.

## Non-goals

- No change to what a doc frame contains or how it looks, beyond its width and
  the wrapped description.
- No cross-file links, and no automatic updates when a component changes.

## Design

### 1. Shared links

The link moves from private to shared plugin data, namespace `componentdocs`:

| Node | Key | Value |
|---|---|---|
| Component or set | `docId` | the doc frame's id |
| Doc frame | `sourceId` | the component's id |
| Doc frame | `options` | JSON of the options used |
| Doc frame | `description` | the description text used |
| Doc frame | `componentDescription` | the component's description at that build |

Reads fall back to the private keys, so docs made before 1.1 still resolve.
Every write sets the shared key and clears the private one, so a doc moves to
shared data on its next update. Hosts without private plugin data (`use_figma`
throws on it) read it as empty.

### 2. Two-way check

Duplicating a doc frame copies its plugin data, so the copy also points at the
component. A link counts only when both sides point at each other: the
component's `docId` is this frame and the frame's `sourceId` is this component.

### 3. Description

Text written in the doc wins on update, as before. A doc that still shows the
component's description from the last build follows the component, so a
changed component description reaches its doc. With no text, the doc takes the
component's description, then the placeholder. Docs from before 1.1 have no
`componentDescription`, so they keep their text.

### 4. Width

The frame widens only for its variant previews. A single component, or a set
with previews off, gets the 560 px frame however wide the component is. The
description wraps at the frame's width, and an updated frame hugs its content
again after `resize()`.

### 5. Headless build

`docs.ts` holds the generator, `code.ts` wires it to the panel, and
`headless.ts` exports `generateDocs`, `docFor` and `sourceFor` for scripts.
`npm run build` writes `dist/headless.js`, an IIFE that defines
`componentDocs`.

## Testing

`npm test` runs `node:test` on the logic that doesn't need Figma (`links.ts`,
`layout.ts`). In Figma, `dist/headless.js` ran through `use_figma` on a library
file: generate, update in place with the same id, a duplicate that doesn't
count as linked, and ten docs placed in their pages' Documentation sections.
