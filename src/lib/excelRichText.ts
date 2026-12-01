import type ExcelJS from "exceljs";

type Font = Partial<ExcelJS.Font> | undefined;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapWithFont(text: string, font: Font): string {
  if (!text) return "";
  let html = escapeHtml(text);
  if (!font) return html;
  if (font.strike) html = `<s>${html}</s>`;
  if (font.underline && font.underline !== "none") html = `<u>${html}</u>`;
  if (font.italic) html = `<em>${html}</em>`;
  if (font.bold) html = `<strong>${html}</strong>`;
  return html;
}

function toParagraphs(inlineHtml: string): string {
  return inlineHtml
    .split(/\r?\n/)
    .map((line) => `<p>${line}</p>`)
    .join("");
}

/** Isi cell Excel -> HTML Tiptap (bold, italic, underline, strike, baris baru). */
export function cellToHtml(cell: ExcelJS.Cell): string | undefined {
  const value = cell.value;
  if (value === null || value === undefined || value === "") return undefined;

  const cellFont: Font = cell.font;
  let inline: string;

  if (
    typeof value === "object" &&
    "richText" in value &&
    Array.isArray(value.richText)
  ) {
    const lines: string[] = [""];
    for (const run of value.richText) {
      const font = run.font ?? cellFont;
      run.text.split(/\r?\n/).forEach((part, i) => {
        if (i > 0) lines.push("");
        lines[lines.length - 1] += wrapWithFont(part, font);
      });
    }
    inline = lines.join("\n");
  } else {
    inline = (cell.text ?? "")
      .split(/\r?\n/)
      .map((line) => wrapWithFont(line, cellFont))
      .join("\n");
  }

  const trimmed = inline.replace(/^(\s*\n)+|(\n\s*)+$/g, "").trim();
  if (!trimmed || !cell.text?.trim()) return undefined;
  return toParagraphs(trimmed);
}
