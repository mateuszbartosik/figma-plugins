// ─── Links between a source component and its doc frame ─────────────────────
//
// Stored as SHARED plugin data (namespace `componentdocs`), so other plugins and
// scripts run through the Figma MCP can find a component's doc and build the
// same docs. Docs made before 1.1 keep their links in this plugin's private
// plugin data: reads fall back to it, and the next write moves it to shared data.
//
// Nothing here touches the `figma` global, so the logic runs in plain Node tests.

export const NS = 'componentdocs';
export const KEY_DOC = 'docId'; // on the SOURCE component/set
export const KEY_SOURCE = 'sourceId'; // on the DOC frame
export const KEY_OPTS = 'options'; // on the DOC frame (JSON DocOptions)
export const KEY_DESC = 'description'; // on the DOC frame (cached text)
export const KEY_COMP_DESC = 'componentDescription'; // on the DOC frame (the component's description at the last build)

export const DESC_PLACEHOLDER = 'Add a description for this component…';

export type DocOptions = { includeProps: boolean; includeVariants: boolean; includeNotes: boolean };

/** The parts of a Figma node the link helpers use, so tests can pass plain objects. */
export interface LinkNode {
  readonly id: string;
  readonly type: string;
  getPluginData(key: string): string;
  setPluginData(key: string, value: string): void;
  getSharedPluginData(namespace: string, key: string): string;
  setSharedPluginData(namespace: string, key: string, value: string): void;
}

/** Resolves a node id to a live node, or null if it's gone. */
export type Resolve = (id: string) => Promise<LinkNode | null>;

// Private plugin data only exists for this plugin's own runs: other hosts (the
// Figma MCP's use_figma among them) throw on any call. Treat that as "none".
function readPrivate(node: LinkNode, key: string): string {
  try {
    return node.getPluginData(key);
  } catch {
    return '';
  }
}

function clearPrivate(node: LinkNode, key: string): void {
  try {
    if (node.getPluginData(key)) node.setPluginData(key, '');
  } catch {
    // no private plugin data in this host
  }
}

export function getLink(node: LinkNode, key: string): string {
  return node.getSharedPluginData(NS, key) || readPrivate(node, key);
}

export function setLink(node: LinkNode, key: string, value: string): void {
  node.setSharedPluginData(NS, key, value);
  clearPrivate(node, key); // drop the pre-1.1 private copy
}

/** Write the bidirectional link between a source component and its doc frame. */
export function linkNodes(source: LinkNode, doc: LinkNode): void {
  setLink(source, KEY_DOC, doc.id);
  setLink(doc, KEY_SOURCE, source.id);
}

/** Cache the options, the description, and the component's own description used to build a doc. */
export function saveDocMeta(doc: LinkNode, opts: DocOptions, description: string, componentDescription = ''): void {
  setLink(doc, KEY_OPTS, JSON.stringify(opts));
  setLink(doc, KEY_DESC, description);
  setLink(doc, KEY_COMP_DESC, componentDescription);
}

/** Read the cached options from a doc frame, or null if absent/corrupt. */
export function readDocOptions(doc: LinkNode): DocOptions | null {
  const raw = getLink(doc, KEY_OPTS);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DocOptions;
  } catch {
    return null;
  }
}

export function readDocSourceId(doc: LinkNode): string {
  return getLink(doc, KEY_SOURCE);
}

export function readSourceDocId(source: LinkNode): string {
  return getLink(source, KEY_DOC);
}

/** True if this node carries a doc link. It may still be a copy: see linkedSource. */
export function isDocFrame(node: LinkNode): boolean {
  return readDocSourceId(node) !== '';
}

function isComponent(node: LinkNode): boolean {
  return node.type === 'COMPONENT' || node.type === 'COMPONENT_SET';
}

/**
 * The doc frame that documents this source. Both sides must point at each other:
 * a duplicated doc frame keeps its original's sourceId, so a one-way match would
 * let the copy take the original's place.
 */
export async function linkedDoc(source: LinkNode, resolve: Resolve): Promise<LinkNode | null> {
  const id = readSourceDocId(source);
  if (!id) return null;
  const doc = await resolve(id);
  if (!doc || doc.type !== 'FRAME') return null;
  return readDocSourceId(doc) === source.id ? doc : null;
}

/** The source component this doc frame documents, with the same two-way check. */
export async function linkedSource(doc: LinkNode, resolve: Resolve): Promise<LinkNode | null> {
  const id = readDocSourceId(doc);
  if (!id) return null;
  const source = await resolve(id);
  if (!source || !isComponent(source)) return null;
  return readSourceDocId(source) === doc.id ? source : null;
}

/**
 * The description to put in a doc. Text the user wrote in the existing doc wins.
 * A doc still showing the component's description from the last build follows
 * the component, so a changed component description reaches its doc. Otherwise
 * the component's own description, then the placeholder.
 */
export function pickDescription(
  docText: string | null,
  componentDescription: string,
  lastComponentDescription: string | null = '',
): string {
  const written = (docText ?? '').trim();
  const fromComponent = (componentDescription ?? '').trim();
  const showsLastComponentText = written !== '' && written === (lastComponentDescription ?? '').trim();
  if (written && written !== DESC_PLACEHOLDER && !showsLastComponentText) return docText as string;
  return fromComponent || DESC_PLACEHOLDER;
}
