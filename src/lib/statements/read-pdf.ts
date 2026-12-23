import type { TextItem } from "./types.ts";

export type PdfResult = { ok: true; items: TextItem[] } | { ok: false; reason: "password" | "wrong-password" | "unreadable" };

/** Reads the text of a PDF in the browser. The file is never uploaded. */
export async function readPdf(file: File, password?: string): Promise<PdfResult> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();

  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), password, verbosity: 0 });
  try {
    const doc = await task.promise;
    const items: TextItem[] = [];
    for (let page = 1; page <= doc.numPages; page++) {
      const content = await (await doc.getPage(page)).getTextContent();
      for (const i of content.items) {
        if ("str" in i && i.str.trim()) items.push({ page, x: i.transform[4], y: i.transform[5], width: i.width, text: i.str });
      }
    }
    return { ok: true, items };
  } catch (e) {
    if (e instanceof pdfjs.PasswordException) {
      return { ok: false, reason: e.code === pdfjs.PasswordResponses.INCORRECT_PASSWORD ? "wrong-password" : "password" };
    }
    return { ok: false, reason: "unreadable" };
  } finally {
    await task.destroy();
  }
}
