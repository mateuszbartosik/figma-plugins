// The doc generator without the plugin panel, for scripts that run the Plugin API
// directly: the Figma MCP's use_figma, or another plugin.
//
// `npm run build` writes dist/headless.js, which defines a `componentDocs` global.
// Paste it into the script, then call, for example:
//
//   return await componentDocs.generateDocs('12:34', {
//     includeProps: true, includeVariants: true, includeNotes: true,
//   });
//
// It returns { propCount, variantCount, mode: 'generate' | 'update', docId }.
// A new doc lands 80 px right of its component, on the component's page; an
// existing linked doc is updated where it is. Links use shared plugin data
// (namespace `componentdocs`), so the plugin panel updates these docs too.
// docFor(component) and sourceFor(docFrame) follow a link with the same
// two-way check the panel uses.

export { generateDocs, docFor, sourceFor } from './docs.ts';
export { NS, KEY_DOC, KEY_SOURCE } from './links.ts';
