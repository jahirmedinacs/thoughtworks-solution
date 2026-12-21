/** Browsers collapse whitespace when rendering, so page text is compared after the same normalisation. */
export const normalizeText = (text: string): string => text.replace(/\s+/g, ' ').trim();
