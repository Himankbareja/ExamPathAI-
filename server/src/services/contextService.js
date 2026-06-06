const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9\s]/g, " ");

const tokenize = (value) => {
  return normalize(value)
    .split(/\s+/)
    .filter((word) => word.length > 3);
};

export const getRelevantContext = (pdfText, question, maxChunks = 5) => {
  if (!pdfText) return "";

  const words = pdfText.split(/\s+/);
  const chunks = [];
  const chunkSize = 220;
  const overlap = 40;

  for (let index = 0; index < words.length; index += chunkSize - overlap) {
    chunks.push(words.slice(index, index + chunkSize).join(" "));
  }

  const queryTerms = new Set(tokenize(question));
  const scored = chunks.map((chunk) => {
    const chunkTerms = tokenize(chunk);
    const score = chunkTerms.reduce((total, term) => total + (queryTerms.has(term) ? 1 : 0), 0);
    return { chunk, score };
  });

  const best = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxChunks)
    .map((item) => item.chunk);

  return best.join("\n\n---\n\n");
};
