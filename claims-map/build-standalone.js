// Builds claims-map.html: index.html with every vendor/ script and stylesheet inlined,
// so the map works as one file (e.g. downloaded alone from GitHub or emailed).
// Run from the repo root after editing index.html:  node claims-map/build-standalone.js
const fs = require("fs"), path = require("path");
const dir = __dirname;
let html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const read = f => fs.readFileSync(path.join(dir, f), "utf8");
html = html.replace(/<link rel="stylesheet" href="(vendor\/[^"]+)">/g, (_, f) => `<style>/* ${f} */\n${read(f)}\n</style>`);
html = html.replace(/<script src="(vendor\/[^"]+)"><\/script>/g, (_, f) =>
  `<script>/* ${f} */\n${read(f).replace(/<\/script/gi, "<\\/script")}\n</script>`);
if (/(src|href)="vendor\//.test(html)) throw new Error("a vendor reference was not inlined");
html = html.replace("<head>", "<head>\n<!-- GENERATED from index.html by build-standalone.js – edit index.html, then rebuild. -->");
fs.writeFileSync(path.join(dir, "claims-map.html"), html);
console.log("wrote claims-map.html", (html.length / 1024).toFixed(0) + " KB");
