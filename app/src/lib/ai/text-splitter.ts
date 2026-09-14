/**
 * Splits text into high-density semantic chunks.
 * Uses adaptive chunk sizing so that even massive documents
 * stay within single-batch limits (~50-60 chunks) for instant 2-3s processing.
 */
export function splitTextIntoChunks(
  text: string,
  targetChunkSize: number = 3500,
  chunkOverlap: number = 350,
  maxChunks: number = 60
): string[] {
  // Clean text: strip excessive linebreaks and whitespace
  const cleanedText = text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  if (!cleanedText) return [];

  // Adapt chunk size for large documents so total chunks <= maxChunks
  const effectiveChunkSize = Math.max(
    targetChunkSize,
    Math.ceil(cleanedText.length / maxChunks)
  );
  const effectiveOverlap = Math.min(chunkOverlap, Math.floor(effectiveChunkSize * 0.15));

  const chunks: string[] = [];
  let i = 0;

  while (i < cleanedText.length) {
    let end = Math.min(i + effectiveChunkSize, cleanedText.length);

    // If we're not at the end of the text, look for natural paragraph or sentence breaks
    if (end < cleanedText.length) {
      let breakIndex = cleanedText.lastIndexOf('\n\n', end);
      if (breakIndex < i || (end - breakIndex) > effectiveOverlap * 2) {
        breakIndex = cleanedText.lastIndexOf('\n', end);
      }
      if (breakIndex < i || (end - breakIndex) > effectiveOverlap * 2) {
        breakIndex = cleanedText.lastIndexOf('. ', end);
      }
      if (breakIndex < i || (end - breakIndex) > effectiveOverlap * 2) {
        breakIndex = cleanedText.lastIndexOf(' ', end);
      }

      if (breakIndex > i) {
        end = breakIndex + 1;
      }
    }

    const chunk = cleanedText.slice(i, end).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    const nextI = end - effectiveOverlap;
    if (nextI <= i) {
      i = end;
    } else {
      i = nextI;
    }
  }

  return chunks;
}

