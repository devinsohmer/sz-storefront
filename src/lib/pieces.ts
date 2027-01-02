/** Pieces whose main print is on the back. Their second photo is that back, so it lies face up. */
const PRINT_ON_BACK = new Set([
  'strike-the-schedules-tee-2',
  '140-days-hoodie-2',
  'founding-seal-hoodie-2',
  'the-asterisk-hoodie-2',
]);

export const showsBackFirst = (slug: string, photoCount: number): boolean =>
  PRINT_ON_BACK.has(slug) && photoCount > 1;

export const WORN_CLIP_BASE = 'https://schedule-zero-media.pages.dev/';

export const WORN_CLIPS: Record<string, string> = {
  'strike-the-schedules-tee-2': 'strike-reveal.mp4',
  'representing-myself-tee': 'representing-reveal.mp4',
  '140-days-hoodie-2': '140-days-reveal.mp4',
  '98-tee': '98-tee-reveal.mp4',
  'clean-slate-heavyweight-crewneck-sweatshirt': 'clean-slate-reveal.mp4',
};

export const getWornClipUrl = (slug: string): string | null => {
  const file = WORN_CLIPS[slug];
  return file ? `${WORN_CLIP_BASE}${file}` : null;
};
