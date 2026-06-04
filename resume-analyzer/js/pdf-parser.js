/**
 * Extract plain text from a PDF file using PDF.js
 */
const PdfParser = {
  MAX_SIZE_MB: 5,

  validateFile(file) {
    if (!file) return { ok: false, error: "No file selected." };
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return { ok: false, error: "Please upload a PDF file." };
    }
    if (file.size > this.MAX_SIZE_MB * 1024 * 1024) {
      return { ok: false, error: `File must be under ${this.MAX_SIZE_MB}MB.` };
    }
    return { ok: true };
  },

  async extractText(file) {
    const validation = this.validateFile(file);
    if (!validation.ok) throw new Error(validation.error);

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => item.str)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      pages.push(pageText);
    }

    const fullText = pages.join("\n\n").trim();
    if (!fullText || fullText.length < 50) {
      throw new Error(
        "Could not extract enough text. The PDF may be scanned or image-only — try a text-based PDF."
      );
    }

    return {
      text: fullText,
      pageCount: pdf.numPages,
      wordCount: fullText.split(/\s+/).filter(Boolean).length
    };
  }
};
