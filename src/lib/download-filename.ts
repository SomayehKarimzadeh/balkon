export function downloadFilename(disposition: string | null, fallback: string): string {
  const encoded = disposition?.match(/filename\*\s*=\s*(?:"?UTF-8'')[^;]+/i)?.[0];
  let name =
    disposition?.match(/filename\s*=\s*"((?:\\.|[^"])*)"/i)?.[1] ??
    disposition?.match(/filename\s*=\s*([^;]+)/i)?.[1];
  if (encoded) {
    try {
      name = decodeURIComponent(
        encoded
          .replace(/^filename\*\s*=\s*"?UTF-8''/i, "")
          .replace(/"$/, "")
          .trim(),
      );
    } catch {
      /* Use the ordinary filename when the encoded header is invalid. */
    }
  }
  const safe = name
    ?.replace(/\\"/g, '"')
    .split(/[\\/]/)
    .at(-1)
    ?.replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 180);
  return safe && safe !== "." && safe !== ".." ? safe : fallback;
}
