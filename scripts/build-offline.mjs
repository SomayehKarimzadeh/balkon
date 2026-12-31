import { readFile, writeFile } from "node:fs/promises";
import { compile } from "@tailwindcss/node";
import { format, resolveConfig } from "prettier";

// Generate a self-contained offline document: no network or CDN stylesheet is required.
const document = `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="theme-color" content="#123b63" />
    <title>اتصال اینترنت | بالکن</title>
    <!-- TAILWIND -->
    <script>document.documentElement.dataset.theme = document.cookie.split('; ').includes('balkon_theme=dark') ? 'dark' : 'light';</script>
  </head>
  <body class="m-0 grid min-h-svh place-items-center bg-canvas px-5 py-7 text-center leading-loose text-ink [font-family:Estedad,Tahoma,sans-serif]">
    <main class="w-full max-w-[440px] rounded-[20px] border border-line bg-surface px-[26px] py-9 shadow-sm max-[361px]:px-5 max-[361px]:py-7">
      <div class="mx-auto grid size-[76px] place-items-center rounded-[20px] bg-soft text-link" aria-hidden="true">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="m2 2 20 20M8.5 16.5a5 5 0 0 1 7 0M12 20h.01M2 8.8a16 16 0 0 1 2.4-1.6M8 5.5a16 16 0 0 1 14 3.3M5 12.5a11 11 0 0 1 3.5-2M12.5 10a11 11 0 0 1 6.5 2.5" />
        </svg>
      </div>
      <span class="mt-5 block text-sm text-link">بالکن؛ مدیریت ساختمان</span>
      <h1 class="my-3 text-[23px] leading-[1.8] font-bold max-[361px]:text-xl">اتصال به اینترنت برقرار نیست.</h1>
      <p class="mb-[23px] text-sm text-muted">اتصال اینترنت خود را بررسی کنید و دوباره تلاش کنید. پس از برقراری اتصال، همان صفحه دوباره باز می‌شود.</p>
      <button class="min-h-12 w-full cursor-pointer rounded-[9px] border-0 bg-[#123b63] px-[18px] py-3 text-base font-bold text-white hover:bg-[#0b2b4c] focus-visible:outline-3 focus-visible:outline-offset-[5px] focus-visible:outline-[#825c1d]" type="button" onclick="window.location.reload()">تلاش دوباره</button>
      <a class="mt-[18px] inline-block text-sm text-link underline-offset-[5px] focus-visible:outline-3 focus-visible:outline-offset-[5px] focus-visible:outline-[#825c1d]" href="/">رفتن به صفحهٔ اصلی</a>
      <small class="mt-[23px] block border-t border-line pt-[18px] text-sm text-muted">برای ورود و دریافت اطلاعات به‌روز، به اینترنت نیاز دارید.</small>
    </main>
  </body>
</html>`;

const candidates = [...document.matchAll(/class="([^"]+)"/g)].flatMap((match) =>
  match[1].split(/\s+/),
);
const themeStyles = (
  await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8")
).replace('@import "tailwindcss";', '@import "tailwindcss" source(none);');
const compiler = await compile(themeStyles, {
  base: process.cwd(),
  onDependency() {},
});
const font = await readFile(new URL("../src/app/fonts/Estedad-Medium.ttf", import.meta.url));
const embeddedFont = `@font-face { font-family: Estedad; src: url(data:font/ttf;base64,${font.toString("base64")}) format("truetype"); font-weight: 400 500; font-style: normal; font-display: swap; }`;
const css = embeddedFont + compiler.build(candidates);
await writeFile(
  "public/offline.html",
  await format(document.replace("<!-- TAILWIND -->", `<style>\n${css}\n</style>`), {
    ...(await resolveConfig("public/offline.html")),
    parser: "html",
  }),
);
console.log("Generated public/offline.html with local Tailwind utilities.");
