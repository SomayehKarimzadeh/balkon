// Read just the header and first five CSV rows; quoted commas/newlines are supported.
export function parseCsvPreview(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"') {
      if (quoted && source[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && source[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
      if (rows.length === 6) break;
    } else cell += char;
  }
  if (quoted) throw new Error("قالب CSV معتبر نیست؛ نقل‌قول بسته‌نشده وجود دارد.");
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  if (rows.length < 2)
    throw new Error("فایل باید شامل عنوان ستون‌ها و حداقل یک ردیف اطلاعات باشد.");
  if (rows.some((values) => values.length !== rows[0].length))
    throw new Error("تعداد ستون‌های ردیف‌ها با عنوان‌ها یکسان نیست.");
  return rows;
}
