// Doc frame sizing. Nothing here touches the `figma` global, so it runs in
// plain Node tests.

export const PAD_H = 24;
export const MIN_CONTENT_W = 512; // col1 + col2 + col3 minimum

/**
 * The doc frame widens only to fit its variant previews: with the grid shown,
 * the content is as wide as the widest variant. Without it the frame stays at
 * the minimum, however wide the component is. docW adds the side padding.
 */
export function docWidths(variantWidths: number[], showsVariantGrid: boolean): { contentW: number; docW: number } {
  const contentW = showsVariantGrid ? Math.max(MIN_CONTENT_W, ...variantWidths) : MIN_CONTENT_W;
  return { contentW, docW: contentW + PAD_H * 2 };
}
