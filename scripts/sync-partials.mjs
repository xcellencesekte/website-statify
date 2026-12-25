// Salin partials/*.html ke setiap halaman di antara penanda <!-- partial:NAMA --> ... <!-- /partial:NAMA -->.
// Menu aktif diambil dari <body data-page="...">. Jalankan: npm run sync
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const PAGES = readdirSync(".").filter((d) => d.endsWith("_desktop")).map((d) => `${d}/index.html`);
const partial = (name) => readFileSync(`partials/${name}.html`, "utf8").replace(/\r\n/g, "\n").trimEnd();

for (const file of PAGES) {
  const raw = readFileSync(file, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  let html = raw.replace(/\r\n/g, "\n");
  const page = (html.match(/<body[^>]*\sdata-page="([^"]+)"/) || [])[1];
  if (!page) throw new Error(`${file}: <body data-page="..."> tidak ditemukan`);

  html = html.replace(/<!-- partial:([a-z-]+) -->[\s\S]*?<!-- \/partial:\1 -->/g, (_, name) => {
    let body = partial(name);
    if (name === "nav") {
      body = body.replace(new RegExp(`(data-page="${page}")`, "g"), '$1 aria-current="page"');
    }
    return `<!-- partial:${name} -->\n${body}\n<!-- /partial:${name} -->`;
  });
  writeFileSync(file, html.replace(/\n/g, eol));
  console.log(`disinkronkan: ${file} (${page})`);
}
