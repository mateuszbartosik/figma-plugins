import { generateDocs, getSelectionInfo, resolveLiveNode } from './docs.ts';
import type { DocOptions } from './links.ts';

figma.showUI(__html__, { width: 360, height: 480, title: 'Component Docs' });

// ─── Message handler ──────────────────────────────────────────────────────────

figma.ui.onmessage = async (msg: { type: string; [key: string]: unknown }) => {
  if (msg.type === 'init') {
    const info = await getSelectionInfo();
    figma.ui.postMessage(info ? { type: 'context', info } : { type: 'no-selection' });
  }

  if (msg.type === 'generate') {
    try {
      const result = await generateDocs(msg.nodeId as string, msg.options as DocOptions);
      const doc = await resolveLiveNode(result.docId);
      if (doc && doc.type === 'FRAME') {
        figma.currentPage.selection = [doc as FrameNode];
        figma.viewport.scrollAndZoomIntoView([doc as FrameNode]);
      }
      figma.ui.postMessage({ type: 'done', ...result });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      figma.notify(`Error: ${message}`, { error: true });
      figma.ui.postMessage({ type: 'error', message });
    }
  }

  if (msg.type === 'reveal') {
    const doc = await resolveLiveNode(msg.docId as string);
    if (doc && doc.type === 'FRAME') {
      figma.currentPage.selection = [doc as FrameNode];
      figma.viewport.scrollAndZoomIntoView([doc as FrameNode]);
    }
  }

  if (msg.type === 'close') {
    figma.closePlugin();
  }
};

figma.on('selectionchange', async () => {
  const info = await getSelectionInfo();
  figma.ui.postMessage(info ? { type: 'context', info } : { type: 'no-selection' });
});
