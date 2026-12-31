/** Pieces whose main print is on the back. Their second photo is that back, so it lies face up. */
const PRINT_ON_BACK = new Set([
  'strike-the-schedules-tee-2',
  '140-days-hoodie-2',
  'founding-seal-hoodie-2',
  'the-asterisk-hoodie-2',
]);

export const showsBackFirst = (slug: string, photoCount: number): boolean =>
  PRINT_ON_BACK.has(slug) && photoCount > 1;
