import fs from 'node:fs';
const ROOT = 'worker/';
const html = fs.readFileSync(process.argv[2] || '/tmp/live.html', 'utf8');
const st = html.indexOf('<style>'), se = html.indexOf('</style>', st);
const BASE_CSS = html.slice(st + 7, se);
const snA = html.indexOf('<nav class="cw-slotnav"');
const snB = html.indexOf('<!--/cw-slotnav-->') + 19;
const SLOTNAV = html.slice(snA, snB);
const gA = html.indexOf('<footer id="ghf-agent-footer"');
const gB = html.indexOf('</footer>', gA) + 9;
const GHF_FOOT = html.slice(gA, gB);
const TAIL_HTML = html.slice(gB, html.indexOf('</body>'));
if (!BASE_CSS || !SLOTNAV || !GHF_FOOT || !TAIL_HTML.trim()) throw new Error('shell extraction failed');
fs.writeFileSync(ROOT + 'shell.js',
  '// Standard bucklerfamily.estate webapp chrome for the blog pages.\n' +
  '// Extracted from the live production blog page (cedwyn Pages) so the worker\n' +
  '// renders the same shell, navigation, theme CSS and footer as the other webapps.\n' +
  'export const BASE_CSS = ' + JSON.stringify(BASE_CSS) + ';\n' +
  'export const SLOTNAV = ' + JSON.stringify(SLOTNAV) + ';\n' +
  'export const GHF_FOOT = ' + JSON.stringify(GHF_FOOT) + ';\n' +
  'export const TAIL_HTML = ' + JSON.stringify(TAIL_HTML) + ';\n');
console.log('shell.js:', BASE_CSS.length, SLOTNAV.length, GHF_FOOT.length, TAIL_HTML.length);

let s = fs.readFileSync(ROOT + 'index.js', 'utf8');
if (!s.includes("from './shell.js'")) {
  const rep = (a, b) => { if (!s.includes(a)) throw new Error('missing: ' + a.slice(0, 80)); s = s.replace(a, b); };
  rep("import { SEED, CANDIDATES } from './data.js';",
    "import { SEED, CANDIDATES } from './data.js';\nimport { BASE_CSS, SLOTNAV, GHF_FOOT, TAIL_HTML } from './shell.js';");
  rep("const DEFAULT_IMG = ORIGIN + '/maps/img/og.jpg';",
    "const DEFAULT_IMG = 'https://bucklerfamily.estate/_cedwyn/og/share-blog-c584deb6.jpg';");
  rep("function postImage(p, used) { const [img] = farmArt(p, used); return img.startsWith('http') ? img : ORIGIN + img; }",
    "const APEX_IMG = 'https://bucklerfamily.estate';\nfunction apexImg(u) { return String(u || '').replace(/^https:\\/\\/cedwyn\\.bucklerfamily\\.estate/, APEX_IMG); }\nfunction postImage(p, used) { const [img] = farmArt(p, used); return img.startsWith('http') ? apexImg(img) : APEX_IMG + img; }");
  rep("const SHARE_IMG = 'https://cedwyn.bucklerfamily.estate/_cedwyn/og/share-blog-c584deb6.jpg';",
    "const SHARE_IMG = 'https://bucklerfamily.estate/_cedwyn/og/share-blog-c584deb6.jpg';");
  rep("const src = img.startsWith('http') ? img.replace(ORIGIN, '') : img;\n  const alt = art ? `${art}, a painting of Great House Farm from the Garden Gallery` : '';",
    "const src = img.startsWith('http') ? apexImg(img) : APEX_IMG + img;\n  const alt = art ? `${art}, a painting of Great House Farm from the Garden Gallery` : p.title;");
  rep('<img src="${a[0]}" alt="${esc(a[1])}, a painting from the Garden Gallery"',
    '<img src="${APEX}${a[0]}" alt="${esc(a[1])}, a painting from the Garden Gallery"');
  rep('<form method="post" action="/api/list/subscribe" novalidate>',
    '<form method="post" action="${APEX}/api/list/subscribe" novalidate>');
  rep('<a href="/dartboard/legal/">Privacy notice</a>', '<a href="${APEX}/dartboard/legal/">Privacy notice</a>');
  s = s.split('href="/ebooks/?utm_source=blog&utm_medium=post&utm_campaign=cta"').join('href="${APEX}/ebooks/?utm_source=blog&utm_medium=post&utm_campaign=cta"');
  rep("function indexMain(posts) { return `<h1>Blog</h1>${digestBox('index')}", "function indexMain(posts) { return `${digestBox('index')}");
  const pmA = s.indexOf('function postMain(p) {'), pmB = s.indexOf('\n}', pmA) + 2;
  if (pmA < 0 || pmB < 2) throw new Error('postMain not found');
  s = s.slice(0, pmA) +
    "function postMain(p) {\n" +
    "  return `<article class=\"bl-post\"><p class=\"bl-date\"><time datetime=\"${esc(p.date)}\">${new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' })}</time></p><img src=\"${esc(postImage(p))}\" alt=\"${esc(farmArt(p)[1] ? farmArt(p)[1] + ', a painting of Great House Farm from the Garden Gallery' : p.title)}\"><div class=\"bl-body\">${postHtml(p).replace(/https:\\/\\/cedwyn\\.bucklerfamily\\.estate(?=\\/)/g, '')}</div>${digestBox('post')}<p class=\"bl-cta\" data-cw-noclamp><a href=\"${APEX}/ebooks/?utm_source=blog&utm_medium=post&utm_campaign=cta\">E-books from the records · first editions free →</a></p><p class=\"bl-back\"><a href=\"/blog/\">← Blog</a></p></article>`;\n" +
    "}" + s.slice(pmB);
  rep('.bl-wrap{max-width:760px;margin:0 auto;padding:16px}', '.bl-main{max-width:760px;margin:0 auto;padding:8px 0 24px}');
  rep('.bl-wrap h1{', '.bl-main h1{');
  rep('.bl-wrap a{', '.bl-main a{');
  const ppA = s.indexOf('function plainPage(meta, main) {'), ppB = s.indexOf('// ---------- auto-post', ppA);
  if (ppA < 0 || ppB < 0) throw new Error('plainPage block not found');
  s = s.slice(0, ppA) + fs.readFileSync(new URL('./blog-shell-page.txt', import.meta.url), 'utf8') + s.slice(ppB);
  rep("return render({ title: 'Blog · Cedwyn', desc: SITE_DESC, url: BLOG, image: SHARE_IMG }, indexMain(posts));",
    "return render({ title: 'Blog · Cedwyn', desc: SITE_DESC, url: BLOG, image: SHARE_IMG }, indexMain(posts), { gauges: gauges(posts) });");
  rep("image: [p.image || DEFAULT_IMG], datePublished: p.date,", "image: [postImage(p)], datePublished: p.date,");
  rep("logo: { '@type': 'ImageObject', url: ORIGIN + '/dartboard/brand/cedwyn-tent-icon-256.webp' } } };",
    "logo: { '@type': 'ImageObject', url: APEX + '/favicon.ico' } } };");
  rep("return render({ title: p.title + ' · Cedwyn', desc: p.summary, url: postUrl(p), image: p.image || DEFAULT_IMG, ld }, postMain(p));",
    "return render({ title: p.title + ' · Cedwyn', desc: p.summary, url: postUrl(p), image: postImage(p), ld }, postMain(p), { kick: 'Blog · ' + new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' }), h1: p.title, lede: p.summary });");
  s = s.split("ORIGIN + '/estate/favicon-32.png'").join("APEX + '/favicon.ico'");
  s = s.split('${ORIGIN}/estate/favicon-32.png').join('${APEX}/favicon.ico');
  s = s.split('esc(p.image)}" length="${p.image_bytes}" type="${/\\.png$/i.test(p.image || \'\') ? \'image/png\' : /\\.webp$/i.test(p.image || \'\') ? \'image/webp\' : \'image/jpeg\'}').join('esc(postImage(p))}" length="${p.image_bytes}" type="${/\\.png$/i.test(postImage(p)) ? \'image/png\' : /\\.webp$/i.test(postImage(p)) ? \'image/webp\' : \'image/jpeg\'}');
  s = s.split('<link rel="enclosure" type="image/jpeg" length="${p.image_bytes}" href="${esc(p.image)}"/>').join('<link rel="enclosure" type="${/\\.webp$/i.test(postImage(p)) ? \'image/webp\' : \'image/jpeg\'}" length="${p.image_bytes}" href="${esc(postImage(p))}"/>');
  fs.writeFileSync(ROOT + 'index.js', s);
  console.log('index.js patched', s.length);
} else console.log('index.js already patched');

let d = fs.readFileSync(ROOT + 'data.js', 'utf8');
if (d.includes('cedwyn.bucklerfamily.estate/')) {
  const sw = (a, b) => { if (!d.includes(a)) throw new Error('data missing: ' + a); d = d.split(a).join(b); };
  d = d.split('https://cedwyn.bucklerfamily.estate/').join('https://bucklerfamily.estate/');
  sw('/ebooks/covers/great-house-farm-wiki-0.2.1.jpg', '/ebooks/covers/words-on-the-record-0.1.0.jpg');
  sw('/ebooks/covers/tymawr-heritage-0.2.0.jpg', '/ebooks/covers/great-house-farm-wiki-0.2.1.jpg');
  sw('/ebooks/covers/williams-buckler-family-0.2.0.jpg', '/nft-art/art/nfa-0016-t.webp');
  sw('/ebooks/covers/cedwyn-0.1.0.jpg', '/nft-art/art/nfa-0018-t.webp');
  sw('/story/media/1791868564541.jpg', '/nft-art/art/nfa-0022-t.webp');
  d = d.replace(/("image":"https:\/\/bucklerfamily\.estate\/nft-art\/art\/nfa-00(?:16|18|22)-t\.webp",[^}]*)"image_bytes":\d+,/g, '$1');
  d = d.replace(/("image":"[^"]*great-house-farm-wiki-0\.2\.1\.jpg"[^}]*"image_bytes":)39709,/, '$149664,');
  d = d.replace(/("image":"[^"]*words-on-the-record-0\.1\.0\.jpg"[^}]*"image_bytes":)49664,/, '$127025,');
  d = d.replace(/("image":"[^"]*maps\/img\/og\.jpg"[^}]*"image_bytes":)153629,/, '$188392,');
  fs.writeFileSync(ROOT + 'data.js', d);
  console.log('data.js patched', d.length);
} else console.log('data.js already patched');
