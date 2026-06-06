import fs from "fs/promises";
import pdf from "pdf-parse";

export const readPdfText = async (filePath) => {
  const dataBuffer = await fs.readFile(filePath);
  const parsed = await pdf(dataBuffer);
  return parsed.text.replace(/\s+/g, " ").trim();
};
