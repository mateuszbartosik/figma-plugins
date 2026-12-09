import { test } from 'node:test';
import assert from 'node:assert';
import {
  NS,
  KEY_DOC,
  KEY_SOURCE,
  KEY_COMP_DESC,
  DESC_PLACEHOLDER,
  linkNodes,
  linkedDoc,
  linkedSource,
  isDocFrame,
  saveDocMeta,
  readDocOptions,
  pickDescription,
} from './links.ts';
import type { LinkNode } from './links.ts';

/** A node with private and shared plugin data, like Figma's. */
function fakeNode(id: string, type: string): LinkNode & { privateData: Map<string, string> } {
  const privateData = new Map<string, string>();
  const shared = new Map<string, string>();
  return {
    id,
    type,
    privateData,
    getPluginData: (k) => privateData.get(k) ?? '',
    setPluginData: (k, v) => (v === '' ? privateData.delete(k) : privateData.set(k, v), undefined),
    getSharedPluginData: (ns, k) => shared.get(`${ns}/${k}`) ?? '',
    setSharedPluginData: (ns, k, v) => (v === '' ? shared.delete(`${ns}/${k}`) : shared.set(`${ns}/${k}`, v), undefined),
  };
}

const resolverFor = (...nodes: LinkNode[]) => async (id: string) => nodes.find((n) => n.id === id) ?? null;

test('linkNodes writes the link both ways as shared plugin data', async () => {
  const source = fakeNode('1:1', 'COMPONENT');
  const doc = fakeNode('1:2', 'FRAME');
  linkNodes(source, doc);
  assert.strictEqual(source.getSharedPluginData(NS, KEY_DOC), '1:2');
  assert.strictEqual(doc.getSharedPluginData(NS, KEY_SOURCE), '1:1');
  const resolve = resolverFor(source, doc);
  assert.strictEqual(await linkedDoc(source, resolve), doc);
  assert.strictEqual(await linkedSource(doc, resolve), source);
});

test('links written before 1.1 (private plugin data) still resolve', async () => {
  const source = fakeNode('1:1', 'COMPONENT_SET');
  const doc = fakeNode('1:2', 'FRAME');
  source.setPluginData(KEY_DOC, '1:2');
  doc.setPluginData(KEY_SOURCE, '1:1');
  const resolve = resolverFor(source, doc);
  assert.strictEqual(await linkedDoc(source, resolve), doc);
  assert.strictEqual(await linkedSource(doc, resolve), source);
});

test('the next write moves a private link to shared data', () => {
  const source = fakeNode('1:1', 'COMPONENT');
  const doc = fakeNode('1:2', 'FRAME');
  source.setPluginData(KEY_DOC, '1:2');
  doc.setPluginData(KEY_SOURCE, '1:1');
  linkNodes(source, doc);
  assert.strictEqual(source.privateData.size, 0);
  assert.strictEqual(doc.privateData.size, 0);
  assert.strictEqual(source.getSharedPluginData(NS, KEY_DOC), '1:2');
});

test('a duplicated doc frame does not take the original doc\'s place', async () => {
  const source = fakeNode('1:1', 'COMPONENT');
  const doc = fakeNode('1:2', 'FRAME');
  linkNodes(source, doc);
  const copy = fakeNode('1:3', 'FRAME');
  copy.setSharedPluginData(NS, KEY_SOURCE, '1:1'); // duplicating keeps the original's link
  const resolve = resolverFor(source, doc, copy);
  assert.ok(isDocFrame(copy));
  assert.strictEqual(await linkedSource(copy, resolve), null);
  assert.strictEqual(await linkedDoc(source, resolve), doc);
});

test('a source whose doc was deleted has no linked doc', async () => {
  const source = fakeNode('1:1', 'COMPONENT');
  const doc = fakeNode('1:2', 'FRAME');
  linkNodes(source, doc);
  assert.strictEqual(await linkedDoc(source, resolverFor(source)), null);
});

test('a doc pointing at something other than a component is not linked', async () => {
  const notAComponent = fakeNode('1:1', 'FRAME');
  const doc = fakeNode('1:2', 'FRAME');
  linkNodes(notAComponent, doc);
  assert.strictEqual(await linkedSource(doc, resolverFor(notAComponent, doc)), null);
});

test('works where private plugin data throws (scripts run through the Figma MCP)', async () => {
  const noPrivate = (n: LinkNode): LinkNode => ({
    ...n,
    getPluginData: () => { throw new Error('getPluginData is not supported in this host runtime'); },
    setPluginData: () => { throw new Error('setPluginData is not supported in this host runtime'); },
  });
  const source = noPrivate(fakeNode('1:1', 'COMPONENT'));
  const doc = noPrivate(fakeNode('1:2', 'FRAME'));
  linkNodes(source, doc);
  const resolve = resolverFor(source, doc);
  assert.strictEqual(await linkedDoc(source, resolve), doc);
  assert.strictEqual(await linkedSource(doc, resolve), source);
});

test('saveDocMeta round-trips options and keeps the component description; bad JSON reads as null', () => {
  const doc = fakeNode('1:2', 'FRAME');
  const opts = { includeProps: true, includeVariants: false, includeNotes: true };
  saveDocMeta(doc, opts, 'Text', 'From the component');
  assert.deepStrictEqual(readDocOptions(doc), opts);
  assert.strictEqual(doc.getSharedPluginData(NS, KEY_COMP_DESC), 'From the component');
  doc.setSharedPluginData(NS, 'options', '{oops');
  assert.strictEqual(readDocOptions(doc), null);
});

test('pickDescription: the doc\'s written text wins, then the component, then the placeholder', () => {
  assert.strictEqual(pickDescription('Written in the doc', 'From the component'), 'Written in the doc');
  assert.strictEqual(pickDescription(DESC_PLACEHOLDER, 'From the component'), 'From the component');
  assert.strictEqual(pickDescription('   ', 'From the component'), 'From the component');
  assert.strictEqual(pickDescription(null, '  From the component  '), 'From the component');
  assert.strictEqual(pickDescription(null, ''), DESC_PLACEHOLDER);
});

test('a doc still showing the component\'s last description follows the component', () => {
  assert.strictEqual(pickDescription('Old text', 'New text', 'Old text'), 'New text');
  assert.strictEqual(pickDescription('Old text', '', 'Old text'), DESC_PLACEHOLDER);
});

test('text edited in the doc survives a changed component description', () => {
  assert.strictEqual(pickDescription('Edited in the doc', 'New text', 'Old text'), 'Edited in the doc');
  assert.strictEqual(pickDescription('Written before 1.1', 'New text', ''), 'Written before 1.1');
});
