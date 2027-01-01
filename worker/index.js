// cedwyn-blog — the Cedwyn blog, its feeds and the daily auto-post. Sion's Tab agent, 27 Oct 2026.
// fetch: /blog/ (index), /blog/p/<slug>/ (post), /blog/rss.xml, /blog/atom.xml, /blog/feed.json, /blog/news-sitemap.xml
// scheduled (cron): picks a Cedwyn page not yet covered, drafts a short post with Workers AI (binding AI, free tier, no key),
// grounds and scans it, publishes to KV (BLOG) or holds it as a draft, then pings IndexNow and the WebSub hub.
import { SEED, CANDIDATES } from './data.js';
import { BASE_CSS, SLOTNAV, GHF_FOOT, TAIL_HTML } from './shell.js';
const ORIGIN = 'https://cedwyn.bucklerfamily.estate';
const BLOG = ORIGIN + '/blog/';
const SITE_TITLE = 'Cedwyn · Great House Farm (Tŷ Mawr) blog';
const SITE_DESC = 'Short posts on the history, heritage and records of Great House Farm (Tŷ Mawr), Llandough, each linked to its record on Cedwyn.';
const DEFAULT_IMG = 'https://bucklerfamily.estate/_cedwyn/og/share-blog-c584deb6.jpg';

// Farm card images (28 Dec 2026): posts without their own image get a
// different outdoor Great House Farm painting per card (94 Garden
// Gallery thumbs, interiors excluded), seeded by slug; within one
// listing picks probe forward so no two cards share an image.
const FARM_ART = [["/nft-art/art/nfa-0001-t.webp", "The Quiet Stalls"], ["/nft-art/art/nfa-0013-t.webp", "Lane Under Blossom"], ["/nft-art/art/nfa-0014-t.webp", "The Yard Gate in June"], ["/nft-art/art/nfa-0015-t.webp", "Woodpile by the Old Wall"], ["/nft-art/art/nfa-0016-t.webp", "Stable Row at Noon"], ["/nft-art/art/nfa-0017-t.webp", "Foxglove Barn"], ["/nft-art/art/nfa-0018-t.webp", "The Hidden Door"], ["/nft-art/art/nfa-0019-t.webp", "Long Barn, Long Grass"], ["/nft-art/art/nfa-0020-t.webp", "Cart Track and Barrel"], ["/nft-art/art/nfa-0021-t.webp", "Field Road Home"], ["/nft-art/art/nfa-0022-t.webp", "The Last Load"], ["/nft-art/art/nfa-0023-t.webp", "Chimneys Through the Pear"], ["/nft-art/art/nfa-0024-t.webp", "Five-Arch Byre"], ["/nft-art/art/nfa-0026-t.webp", "The Gable End"], ["/nft-art/art/nfa-0027-t.webp", "Pigs in the Orchard"], ["/nft-art/art/nfa-0028-t.webp", "Pasture Before the Pines"], ["/nft-art/art/nfa-0029-t.webp", "The Barn Door, Evening"], ["/nft-art/art/nfa-0030-t.webp", "Grazing Under the Oaks"], ["/nft-art/art/nfa-0031-t.webp", "Gateposts and Hawthorn"], ["/nft-art/art/nfa-0032-t.webp", "The Old Porch"], ["/nft-art/art/nfa-0033-t.webp", "Twin Chimneys"], ["/nft-art/art/nfa-0034-t.webp", "Who Waits at the Gate"], ["/nft-art/art/nfa-0035-t.webp", "Lime-Washed House"], ["/nft-art/art/nfa-0036-t.webp", "Knot Garden Path"], ["/nft-art/art/nfa-0037-t.webp", "The Box Hedges"], ["/nft-art/art/nfa-0038-t.webp", "Parterre and Porch"], ["/nft-art/art/nfa-0039-t.webp", "Cottage Corner"], ["/nft-art/art/nfa-0040-t.webp", "Bend in the Track"], ["/nft-art/art/nfa-0041-t.webp", "The Long Range"], ["/nft-art/art/nfa-0042-t.webp", "Open Cart Shed"], ["/nft-art/art/nfa-0043-t.webp", "Lane to the Paddock"], ["/nft-art/art/nfa-0044-t.webp", "The Visitor's Car"], ["/nft-art/art/nfa-0045-t.webp", "Tractor at Rest"], ["/nft-art/art/nfa-0048-t.webp", "Through the Garden Gate"], ["/nft-art/art/nfa-0049-t.webp", "Hayloft Meadow"], ["/nft-art/art/nfa-0050-t.webp", "The Chapel Walls"], ["/nft-art/art/nfa-0051-t.webp", "Tractor by the Barn"], ["/nft-art/art/nfa-0052-t.webp", "The Hay Rake"], ["/nft-art/art/nfa-0053-t.webp", "The Border in Flower"], ["/nft-art/art/nfa-0054-t.webp", "Behind the Dry-Stone Wall"], ["/nft-art/art/nfa-0055-t.webp", "Barn End and Meadow"], ["/nft-art/art/nfa-0056-t.webp", "Pine and Pear"], ["/nft-art/art/nfa-0057-t.webp", "The Porch Door"], ["/nft-art/art/nfa-0061-t.webp", "From the Veranda"], ["/nft-art/art/nfa-0062-t.webp", "Blossom Over the Border"], ["/nft-art/art/nfa-0063-t.webp", "The Garden Shed"], ["/nft-art/art/nfa-0064-t.webp", "The Lawn Through the Arch"], ["/nft-art/art/nfa-0065-t.webp", "Inside the Crown"], ["/nft-art/art/nfa-0066-t.webp", "The Sunken Garden"], ["/nft-art/art/nfa-0067-t.webp", "Water Butt and Shed"], ["/nft-art/art/nfa-0076-t.webp", "The House Over the Hedge"], ["/nft-art/art/nfa-0085-t.webp", "The Lane by the Wall"], ["/nft-art/art/nfa-0086-t.webp", "The Little Porch"], ["/nft-art/art/nfa-0090-t.webp", "Below the Chapel Windows"], ["/nft-art/art/nfa-0091-t.webp", "The Orchard Border"], ["/nft-art/art/nfa-0092-t.webp", "White Gable, White Blossom"], ["/nft-art/art/nfa-0093-t.webp", "The Village Track"], ["/nft-art/art/nfa-0094-t.webp", "The Long Farmhouse"], ["/nft-art/art/nfa-0095-t.webp", "The Road by the House"], ["/nft-art/art/nfa-0096-t.webp", "The Hillside Orchard"], ["/nft-art/art/nfa-0097-t.webp", "The Orchard Dog"], ["/nft-art/art/nfa-0098-t.webp", "The Green Saloon"], ["/nft-art/art/nfa-0101-t.webp", "Pony and Cart"], ["/nft-art/art/nfa-0104-t.webp", "The Walled Garden Plan"], ["/nft-art/art/nfa-0106-t.webp", "The Churchyard Meadow"], ["/nft-art/art/nfa-0108-t.webp", "The White Van"], ["/nft-art/art/nfa-0109-t.webp", "The Barrow by the Barn"], ["/nft-art/art/nfa-0113-t.webp", "The Old Cart"], ["/nft-art/art/nfa-0114-t.webp", "Two Barns Beyond the Meadow"], ["/nft-art/art/nfa-0115-t.webp", "The Bend by the Cottages"], ["/nft-art/art/nfa-0116-t.webp", "The Granary Barn"], ["/nft-art/art/nfa-0117-t.webp", "Cartwheel Row"], ["/nft-art/art/nfa-0119-t.webp", "The Flagstone Walk"], ["/nft-art/art/nfa-0120-t.webp", "The Maze Garden"], ["/nft-art/art/nfa-0121-t.webp", "By the Churchyard Wall"], ["/nft-art/art/nfa-0122-t.webp", "The Gabled Porch"], ["/nft-art/art/nfa-0123-t.webp", "The Narrow Garden Path"], ["/nft-art/art/nfa-0124-t.webp", "The Great Tree"], ["/nft-art/art/nfa-0125-t.webp", "Rainbow Over the Valley"], ["/nft-art/art/nfa-0126-t.webp", "The Cottage Gable"], ["/nft-art/art/nfa-0133-t.webp", "The Blossom Lawn"], ["/nft-art/art/nfa-0134-t.webp", "The Car by the Church"], ["/nft-art/art/nfa-0135-t.webp", "The Grey Tractor"], ["/nft-art/art/nfa-0136-t.webp", "The Meadow Lawn"], ["/nft-art/art/nfa-0140-t.webp", "The Farmhouse Lane"], ["/nft-art/art/nfa-0141-t.webp", "The Long Cottage"], ["/nft-art/art/nfa-0142-t.webp", "The Spaniel's Garden"], ["/nft-art/art/nfa-0144-t.webp", "The Terrace Steps"], ["/nft-art/art/nfa-0150-t.webp", "The Blue Van and Trailer"], ["/nft-art/art/nfa-0151-t.webp", "The Piebald Pony"], ["/nft-art/art/nfa-0154-t.webp", "The Road Past the Farm"], ["/nft-art/art/nfa-0155-t.webp", "Horse and Trap"], ["/nft-art/art/nfa-0157-t.webp", "The Farmhouse Over the Wall"], ["/nft-art/art/nfa-0158-t.webp", "The Trailer by the Wall"]];
function farmArt(p, used) {
  if (p.image && !p.image.endsWith('/maps/img/og.jpg')) return [p.image, ''];
  let h = 2166136261;
  for (const c of String(p.slug || p.title || '')) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  let k = (h >>> 0) % FARM_ART.length;
  if (used) { while (used.has(k)) k = (k + 1) % FARM_ART.length; used.add(k); }
  return FARM_ART[k];
}
const APEX_IMG = 'https://bucklerfamily.estate';
function apexImg(u) { return String(u || '').replace(/^https:\/\/cedwyn\.bucklerfamily\.estate/, APEX_IMG); }
function postImage(p, used) { const [img] = farmArt(p, used); return img.startsWith('http') ? apexImg(img) : APEX_IMG + img; }

const INDEXNOW_KEY = 'fa677e0431be909a80ac62103516fbd0';
const HUB = 'https://pubsubhubbub.appspot.com/';
const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const FEEDS = ['rss.xml', 'atom.xml', 'feed.json', 'news-sitemap.xml'];

// ---------- guardrails (also run on every seed at deploy time)
const BANNED = /\b(says|said|saying|claims?|claimed|according to|hearsay|unverified|alleged(ly)?|allegations?|fraud\w*|stolen|steal\w*|theft|si[oô]n|heraldr\w*|heraldic|coats? of arms|armorial|crest|1547|1552)\b/i;
const ACCUSE = /\b(lie[sd]?|lying|liars?|criminal\w*|crimes?|corrupt\w*|conspir\w*|cover[- ]?ups?|guilty|illegal\w*|unlawful\w*|forg(ed|ery|eries)|deceit\w*|deceiv\w*|dishonest\w*|scandal\w*|villain\w*|thie(f|ves)|bribe\w*|perjur\w*|malice|malicious|shredd\w*|destroy\w*|destruction|conceal\w*|synthetic|suppress\w*|hidden|hiding|manipulat\w*|fabricat\w*|tamper\w*|wrongdoing|misconduct|unjust\w*|injustice|victims?)\b/i;
const FINDING = /\b(proves?|proven|proof that|established that|confirms? that|demonstrates? that|it is clear that|undoubtedly|definitely|without doubt)\b/i;
const PRIVATE = /\b(subject access|SAR|hospital|diagnos\w*|illness|cancer|dementia|medical|medication|disabilit\w*|mental health|home address|phone|telephone|mobile)\b/i;
const PHONE = /(\+?\d[\d ()-]{8,}\d)/;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/;
const POSTCODE = /\b[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\b/i;
const STREET = /\b\d+[a-z]?\s+[A-Z][a-z]+\s+(Road|Street|Lane|Avenue|Close|Drive|Way|Crescent|Court|Place|Terrace|Gardens)\b/;
const STOP = new Set(['with','that','this','from','also','which','their','these','those','there','into','onto','over','under','about','each','every','such','both','them','they','were','have','been','being','will','would','could','should','page','pages','site','includes','include','including','shows','show','showing','offers','provides','presents','features','contains','listed','lists','other','more','most','some','many','well','here','where','when','what','your','within','between','after','before','while']);
const OK_PROPER = new Set(['The','A','An','In','On','At','From','For','Its','It','This','That','These','Those','Each','Every','Today','Cedwyn','Read','Record','Records','Tŷ','Mawr','Great','House','Farm','Wales','Welsh','Llandough','And','But','By','With','Of','As','When','Where','He','She','They','His','Her','Their','There','Some','One','Two','Three','After','Before','During','Since','Until','Around','About','More','Most','Many','No','Not','Who','What','Which','How','Why','We','Our','You','Your','I']);
function scan(post, sourceText) {
  const text = [post.title, post.summary, ...(post.body || [])].join(' \n ');
  const why = [];
  for (const [name, rx] of [['banned word', BANNED], ['accusation word', ACCUSE], ['finding word', FINDING], ['private matter', PRIVATE], ['phone number', PHONE], ['email address', EMAIL], ['postcode', POSTCODE], ['street address', STREET]]) {
    const m = text.match(rx); if (m) why.push(name + ': ' + m[0]);
  }
  if (/\bArgentin|Patagoni|Chubut|Trelew|Gaiman/i.test(text) && post.half !== 'patagonia') why.push('mixes Argentina into a Wales post');
  if (sourceText) {   // grounding: every number and every proper name must already be in the Cedwyn page text
    const src = sourceText.toLowerCase().replace(/[–—‐]/g, '-');
    for (const n of new Set(text.match(/\b\d[\d,.]*\d\b|\b\d\b/g) || [])) if (!src.includes(n.toLowerCase())) why.push('number not in source: ' + n);
    const words = text.replace(/[–—‐]/g, '-').replace(/[“”"‘’'()\[\]:;,.!?]/g, ' ').split(/\s+/);
    for (let i = 1; i < words.length; i++) {
      const w = words[i]; if (!/^[A-ZŴŶÂÊÎÔÛ][\wŵŷâêîôû-]{2,}$/.test(w) || OK_PROPER.has(w)) continue;
      if (!src.includes(w.toLowerCase())) why.push('name not in source: ' + w);
    }
  }
  if (sourceText) {   // each sentence must be built from the page's own words (at least 75% of its longer words appear in the page)
    const src = ' ' + sourceText.toLowerCase().replace(/[^a-z0-9ŵŷâêîôû\s]/g, ' ').replace(/\s+/g, ' ') + ' ';
    for (const s of [post.summary, ...(post.body || [])].join(' ').split(/(?<=[.!?])\s+/)) {
      const ws = s.toLowerCase().replace(/[^a-z0-9ŵŷâêîôû\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w));
      if (ws.length < 3) continue;
      const hit = ws.filter(w => src.includes(' ' + w) ).length / ws.length;
      if (hit < 0.75) why.push('sentence not built from the page: ' + s.slice(0, 80));
    }
  }
  const len = text.length;
  if (len < 200) why.push('too short'); if (len > 2600) why.push('too long');
  return [...new Set(why)];
}

// ---------- data
async function allPosts(env) {
  let gen = [];
  try { gen = JSON.parse((await env.BLOG.get('posts')) || '[]'); } catch (e) { gen = []; }
  const seen = new Set(); const out = [];
  for (const p of [...gen, ...SEED]) { if (!seen.has(p.slug)) { seen.add(p.slug); out.push(p); } }
  out.sort((a, b) => (a.date < b.date ? 1 : -1));
  return out;
}
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const postUrl = p => BLOG + 'p/' + p.slug + '/';
const APEX = 'https://bucklerfamily.estate';
const srcUrl = p => APEX + p.source;
const rfc822 = d => new Date(d).toUTCString();
function postHtml(p) {
  return (p.body || []).map(t => '<p>' + esc(t) + '</p>').join('') +
    '<p><a href="' + esc(srcUrl(p)) + '">Read the record on Cedwyn: ' + esc(srcUrl(p).replace('https://', '')) + '</a></p>';
}

// ---------- feeds
function rss(posts) {
  const items = posts.map(p => `<item><title>${esc(p.title)}</title><link>${postUrl(p)}</link><guid isPermaLink="true">${postUrl(p)}</guid><pubDate>${rfc822(p.date)}</pubDate><description>${esc(p.summary)}</description><content:encoded><![CDATA[<p><img src="${esc(postImage(p))}" alt="${esc(p.title)}"/></p>${postHtml(p)}]]></content:encoded><source url="${BLOG}rss.xml">${esc(SITE_TITLE)}</source>${(p.tags || []).map(t => `<category>${esc(t)}</category>`).join('')}${p.image_bytes ? `<enclosure url="${esc(postImage(p))}" length="${p.image_bytes}" type="${/\.png$/i.test(postImage(p)) ? 'image/png' : /\.webp$/i.test(postImage(p)) ? 'image/webp' : 'image/jpeg'}"/>` : ''}<media:content url="${esc(postImage(p))}" medium="image"/></item>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>${esc(SITE_TITLE)}</title><link>${BLOG}</link><description>${esc(SITE_DESC)}</description><language>en-gb</language><lastBuildDate>${rfc822(posts[0] ? posts[0].date : Date.now())}</lastBuildDate><atom:link href="${BLOG}rss.xml" rel="self" type="application/rss+xml"/><atom:link href="${HUB}" rel="hub"/><image><url>${DEFAULT_IMG}</url><title>${esc(SITE_TITLE)}</title><link>${BLOG}</link></image>${items}</channel></rss>`;
}
function atom(posts) {
  const entries = posts.map(p => `<entry><title>${esc(p.title)}</title><id>${postUrl(p)}</id><link rel="alternate" type="text/html" href="${postUrl(p)}"/><link rel="related" type="text/html" href="${esc(srcUrl(p))}"/>${p.image_bytes ? `<link rel="enclosure" type="${/\.webp$/i.test(postImage(p)) ? 'image/webp' : 'image/jpeg'}" length="${p.image_bytes}" href="${esc(postImage(p))}"/>` : ''}<published>${new Date(p.date).toISOString()}</published><updated>${new Date(p.updated || p.date).toISOString()}</updated><summary>${esc(p.summary)}</summary><content type="html">${esc('<p><img src="' + (postImage(p)) + '" alt=""/></p>' + postHtml(p))}</content>${(p.tags || []).map(t => `<category term="${esc(t)}"/>`).join('')}</entry>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en-GB"><title>${esc(SITE_TITLE)}</title><subtitle>${esc(SITE_DESC)}</subtitle><id>${BLOG}</id><link rel="self" type="application/atom+xml" href="${BLOG}atom.xml"/><link rel="alternate" type="text/html" href="${BLOG}"/><link rel="hub" href="${HUB}"/><updated>${new Date(posts[0] ? (posts[0].updated || posts[0].date) : Date.now()).toISOString()}</updated><author><name>Cedwyn editors</name><uri>${ORIGIN}/</uri></author><icon>${APEX}/favicon.ico</icon><logo>${DEFAULT_IMG}</logo>${entries}</feed>`;
}
function jsonFeed(posts) {
  return JSON.stringify({
    version: 'https://jsonfeed.org/version/1.1', title: SITE_TITLE, home_page_url: BLOG, feed_url: BLOG + 'feed.json', description: SITE_DESC,
    icon: DEFAULT_IMG, favicon: APEX + '/favicon.ico', language: 'en-GB', authors: [{ name: 'Cedwyn editors', url: ORIGIN + '/' }],
    hubs: [{ type: 'WebSub', url: HUB }],
    items: posts.map(p => ({ id: postUrl(p), url: postUrl(p), external_url: srcUrl(p), title: p.title, summary: p.summary, content_html: postHtml(p),
      content_text: (p.body || []).join('\n\n') + '\n\nRead the record on Cedwyn: ' + srcUrl(p), image: postImage(p), banner_image: postImage(p),
      date_published: new Date(p.date).toISOString(), date_modified: new Date(p.updated || p.date).toISOString(), tags: p.tags || [], language: 'en-GB' }))
  }, null, 1);
}
function newsSitemap(posts) {
  const cut = Date.now() - 2 * 86400e3;   // Google News sitemaps list articles from the last two days
  let recent = posts.filter(p => new Date(p.date).getTime() >= cut);
  if (!recent.length) recent = posts.slice(0, 1);
  const urls = recent.map(p => `<url><loc>${postUrl(p)}</loc><news:news><news:publication><news:name>Cedwyn</news:name><news:language>${esc(p.lang || 'en')}</news:language></news:publication><news:publication_date>${new Date(p.date).toISOString()}</news:publication_date><news:title>${esc(p.title)}</news:title></news:news><image:image><image:loc>${esc(postImage(p))}</image:loc></image:image></url>`).join('');
  const all = posts.filter(p => !recent.includes(p)).map(p => `<url><loc>${postUrl(p)}</loc><lastmod>${new Date(p.updated || p.date).toISOString()}</lastmod></url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"><url><loc>${BLOG}</loc><changefreq>daily</changefreq></url>${urls}${all}</urlset>`;
}

// ---------- HTML (the built /blog/ shell carries Cedwyn's shared header; a plain page stands in until it exists)
const DISCOVERY = `<link rel="alternate" type="application/rss+xml" title="Cedwyn blog (RSS)" href="/blog/rss.xml"><link rel="alternate" type="application/atom+xml" title="Cedwyn blog (Atom)" href="/blog/atom.xml"><link rel="alternate" type="application/feed+json" title="Cedwyn blog (JSON Feed)" href="/blog/feed.json">`;
function card(p, used) {
  const [img, art] = farmArt(p, used);
  const src = img.startsWith('http') ? apexImg(img) : APEX_IMG + img;
  const alt = art ? `${art}, a painting of Great House Farm from the Garden Gallery` : p.title;
  return `<article class="bl-card"><a href="/blog/p/${esc(p.slug)}/"><img loading="lazy" src="${esc(src)}" alt="${esc(alt)}"><h2>${esc(p.title)}</h2></a><p>${esc(p.summary)}</p><time datetime="${esc(p.date)}">${new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' })}</time></article>`;
}
// Weekly digest signup (Sion 18:41 GMT 1 Nov 2026: weekly digest of the blog, Garden Gallery art at every opportunity). Posts to the
// site's own list (cedwyn-list, topic 'digest'); works without JavaScript. Sion's Tab agent, v1.10.0.
const DIGEST_ART = [['/nft-art/art/nfa-0014-v0.0.2-t.webp', 'The Yard Gate in June'], ['/nft-art/art/nfa-0122-v0.0.2-t.webp', 'The Gabled Porch'], ['/nft-art/art/nfa-0060-v0.0.2-t.webp', 'The Fireside Corner'], ['/nft-art/art/nfa-0115-v0.0.2-t.webp', 'The Bend by the Cottages']];
function digestBox(src) {
  const a = DIGEST_ART[Math.floor(Date.now() / 864e5) % DIGEST_ART.length];
  return `<section class="bl-digest" id="digest" data-cw-noclamp><a href="/nft-art/" class="bl-dg-art"><img src="${APEX}${a[0]}" alt="${esc(a[1])}, a painting from the Garden Gallery" width="96" height="96" loading="lazy"></a><div class="bl-dg-body"><h2>The weekly digest</h2><p>Every post from the week in one email, with paintings from the Garden Gallery. Free, and you can unsubscribe any time.</p><form method="post" action="${APEX}/api/list/subscribe" novalidate><label for="dg-em-${src}" class="bl-vh">Email</label><input id="dg-em-${src}" type="email" name="email" autocomplete="email" inputmode="email" required placeholder="you@example.com"><span class="bl-hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></span><input type="hidden" name="topic" value="digest"><input type="hidden" name="lang" value="en"><input type="hidden" name="source" value="/blog/${src}"><button type="submit">Sign me up</button></form><p class="bl-pv">We email you once to confirm. <a href="${APEX}/dartboard/legal/">Privacy notice</a></p></div></section>`;
}
function indexMain(posts) { return `${digestBox('index')}<div class="bl-list">${(() => { const used = new Set(); return posts.map(p => card(p, used)).join(''); })()}</div><p class="bl-cta" data-cw-noclamp><a href="${APEX}/ebooks/?utm_source=blog&utm_medium=post&utm_campaign=cta">E-books from the records · first editions free →</a></p><p class="bl-feeds"><a href="/blog/rss.xml">RSS</a> · <a href="/blog/atom.xml">Atom</a> · <a href="/blog/feed.json">JSON Feed</a></p>`; }
function postMain(p) {
  return `<article class="bl-post"><p class="bl-date"><time datetime="${esc(p.date)}">${new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' })}</time></p><img src="${esc(postImage(p))}" alt="${esc(farmArt(p)[1] ? farmArt(p)[1] + ', a painting of Great House Farm from the Garden Gallery' : p.title)}"><div class="bl-body">${postHtml(p).replace(/https:\/\/cedwyn\.bucklerfamily\.estate(?=\/)/g, '')}</div>${digestBox('post')}<p class="bl-cta" data-cw-noclamp><a href="${APEX}/ebooks/?utm_source=blog&utm_medium=post&utm_campaign=cta">E-books from the records · first editions free →</a></p><p class="bl-back"><a href="/blog/">← Blog</a></p></article>`;
}
// Share cards site-wide (30 Oct 2026): every share preview reads 'Williams-Bucklers, Ty Mawr, Cedwyn – <webapp>' with the webapp's card
const SHARE_SITE = 'Williams-Bucklers, Ty Mawr, Cedwyn';
const SHARE_TITLE = 'Williams-Bucklers, Ty Mawr, Cedwyn – Blog';
const SHARE_IMG = 'https://bucklerfamily.estate/_cedwyn/og/share-blog-c584deb6.jpg';
function head(meta) {
  const ld = meta.ld ? `<script type="application/ld+json">${JSON.stringify(meta.ld).replace(/</g, '\\u003c')}</script>` : '';
  const img = meta.image || SHARE_IMG;   // posts: post image or default image, like JSON-LD and the render image
  const imgType = /\.png(\?|$)/i.test(img) ? 'image/png' : /\.webp(\?|$)/i.test(img) ? 'image/webp' : 'image/jpeg';
  const imgDim = img === SHARE_IMG ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : '';
  return `<title>${esc(meta.title)}</title><meta name="description" content="${esc(meta.desc)}"><link rel="canonical" href="${esc(meta.url)}"><meta property="og:type" content="${meta.ld ? 'article' : 'website'}"><meta property="og:title" content="${SHARE_TITLE}"><meta property="og:site_name" content="${SHARE_SITE}"><meta property="og:description" content="${esc(meta.desc)}"><meta property="og:url" content="${esc(meta.url)}"><meta property="og:image" content="${img}"><meta property="og:image:type" content="${imgType}">${imgDim}<meta property="og:image:alt" content="${SHARE_TITLE}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${SHARE_TITLE}"><meta name="twitter:description" content="${esc(meta.desc)}"><meta name="twitter:image" content="${img}">${DISCOVERY}${ld}`;
}
const CSS = `.bl-digest{display:flex;gap:14px;align-items:flex-start;margin:1.2em 0 1.6em;padding:14px;border:1px solid #ffffff33;border-radius:12px;background:#ffffff0d}.bl-dg-art img{display:block;width:96px;height:96px;max-height:none;border-radius:8px;object-fit:cover}.bl-dg-body{flex:1;min-width:0}.bl-digest h2{font-size:1.1rem;margin:0 0 4px}.bl-digest p{margin:0 0 8px;line-height:1.45}.bl-digest form{display:flex;flex-wrap:wrap;gap:8px}.bl-digest input[type=email]{flex:1 1 180px;min-width:0;padding:10px 12px;border-radius:8px;border:1px solid #ffffff55;background:#ffffff14;color:inherit;font:inherit}.bl-digest button{padding:10px 16px;border-radius:8px;border:0;background:#d9cfae;color:#14141c;font:inherit;font-weight:700;cursor:pointer}.bl-pv{font-size:.8rem;opacity:.75;margin-top:6px!important}.bl-vh,.bl-hp{position:absolute!important;left:-5000px!important;width:1px;height:1px;overflow:hidden}@media (max-width:420px){.bl-digest{flex-direction:column}.bl-dg-art img{width:100%;height:auto;max-height:180px}}.bl-cta{margin:1.4em 0;padding:12px 14px;border:1px solid #ffffff33;border-radius:10px}.bl-cta a{font-weight:600}.bl-main{max-width:760px;margin:0 auto;padding:8px 0 24px}.bl-main h1{font-size:clamp(1.6rem,6vw,2.4rem);line-height:1.15;margin:.4em 0}.bl-list{display:grid;gap:18px}.bl-card{border:1px solid #ffffff22;border-radius:10px;overflow:hidden;padding-bottom:10px}.bl-card a{color:inherit;text-decoration:none}.bl-card img,.bl-post img{width:100%;max-height:300px;object-fit:cover;display:block}.bl-card h2{font-size:1.15rem;margin:10px 12px 4px}.bl-card p,.bl-card time{margin:4px 12px;display:block}.bl-card time,.bl-date{opacity:.7;font-size:.85rem}.bl-post p{line-height:1.6}.bl-sum{font-weight:600}.bl-feeds{margin-top:24px;opacity:.8;font-size:.9rem}.bl-main a{overflow-wrap:anywhere}`;
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23141812'/%3E%3Cpath d='M12 40 L32 16 L52 40 Z' fill='%23d8b45a'/%3E%3Crect x='22' y='38' width='20' height='12' fill='%23f2efe4'/%3E%3C/svg%3E";
const GAUGE_CSS = '.gauges{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:14px 0}.gauge{background:var(--panel,#0d0d0d);border:1px solid var(--line,rgba(255,255,255,.16));border-radius:14px;padding:16px;text-align:left;color:var(--ink,#fff)}.gauge .n{display:block;font-size:38px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}.gauge .q{color:var(--muted,#a3a3a3);margin-top:6px;font-size:14px}.gauge .bar{display:block;height:8px;background:#0b100c;border-radius:99px;margin-top:10px;overflow:hidden;padding:0;border:0}.gauge .bar i{display:block;height:100%;background:#d8b45a}.gauge .bar i.info{background:#8fb8d8}';
function fixLinks(html) { return html.replace(/\b(href|src)="\/(?!\/)(?!blog(?:\/|"|#|\?))/g, '$1="' + APEX + '/'); }
const SLOTNAV_FIXED = fixLinks(SLOTNAV), GHF_FIXED = fixLinks(GHF_FOOT), TAIL_FIXED = fixLinks(TAIL_HTML);
const SITE_BAR = '<div class="bar"><a href="' + APEX + '/">Cedwyn Estate</a><span class="stop">36 of 59</span><nav><a href="' + APEX + '/whattheydontsay/">&lsaquo; previous</a><a href="' + APEX + '/hubspot/">next &rsaquo;</a><a href="/blog/">Home</a></nav></div>';
function gauges(posts) {
  const n = posts.length, first = posts[0] || { date: new Date().toISOString() };
  const year = String(first.date).slice(0, 4);
  const inYear = posts.filter(p => String(p.date).slice(0, 4) === year).length;
  const pct = n ? Math.max(6, Math.round(inYear / n * 100)) : 6;
  const day = new Date(first.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' });
  return '<section class="gauges" aria-label="Blog at a glance"><div class="gauge"><span class="n">' + n + '</span><div class="q">posts in the feed</div><div class="bar"><i style="width:100%"></i></div></div><div class="gauge"><span class="n">' + inYear + '</span><div class="q">posted in ' + year + '</div><div class="bar"><i class="info" style="width:' + pct + '%"></i></div></div><div class="gauge"><span class="n">' + day + '</span><div class="q">date of the newest post</div><div class="bar"><i style="width:100%"></i></div></div><div class="gauge"><span class="n">3</span><div class="q">feeds: RSS · Atom · JSON Feed</div><div class="bar"><i style="width:100%"></i></div></div></section>';
}
function page(meta, main, opts) {
  opts = opts || {};
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000"><script src="${APEX}/_cedwyn/runtime.js?v=18" data-theme="blog"></script>${head(meta)}<link rel="icon" href="${FAVICON}"><style>${BASE_CSS}${GAUGE_CSS}${CSS}</style><script src="${APEX}/_cedwyn/agent-tools.js" defer data-agent-footer="webmcp"></script><script src="${APEX}/_cedwyn/clamp.js?v=4" defer></script><script src="${APEX}/_cedwyn/wiki.js?v=1" defer></script><script src="${APEX}/_cedwyn/glossary-modal.js?v=1.0.0" defer></script><script src="${APEX}/_cedwyn/ghf/ghf-boot.js?v=2.1.31"></script></head><body>${SLOTNAV_FIXED}<div class="wrap">${SITE_BAR}<header class="head"><p class="kick">${esc(opts.kick || 'The record, week by week')}</p><h1>${esc(opts.h1 || 'Blog')}</h1><p class="lede">${esc(opts.lede || SITE_DESC)}</p></header>${opts.gauges || ''}<main id="blog-main" class="bl-main">${main}</main><footer class="foot"><p>Cedwyn · Great House Farm (Tŷ Mawr), Llandough</p><p><a href="${APEX}/ebooks/">E-books</a> · <a href="${APEX}/subscribe/">New records by email</a></p></footer></div>${GHF_FIXED}${TAIL_FIXED}</body></html>`;
}
function render(meta, main, opts) {
  return new Response(page(meta, main, opts), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
// ---------- auto-post
function pageText(html) {
  let s = html.replace(/<(script|style|noscript|svg|template)[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&rsquo;/g, '’').replace(/&quot;/g, '"').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ');
  for (const cut of ['For agents · Docs', 'Page version & change log', 'FOR AI AGENTS']) { const i = s.indexOf(cut); if (i > 300) s = s.slice(0, i); }
  return s.trim();
}
function slugify(t) { return t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70); }
function looseJSON(raw) {   // v1.10.1: recover title/summary/body when the model reply is not strict JSON
  const s = String(raw || ''); const a = s.indexOf('{'), b = s.lastIndexOf('}');
  const core = a >= 0 ? s.slice(a, b > a ? b + 1 : s.length) : s;
  try { return JSON.parse(core); } catch (e) { }
  const pick = k => { const m = core.match(new RegExp('"' + k + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"')); return m ? m[1].replace(/\"/g, '"') : ''; };
  const title = pick('title'), summary = pick('summary');
  const bm = core.match(/"body"\s*:\s*\[([\s\S]*)/);
  let body = [];
  if (bm) body = bm[1].replace(/\]\s*\}?\s*$/, '').split(/\n+|",\s*"/).map(x => x.trim().replace(/^[\s",\[]+|[\s",\]\}]+$/g, '').trim()).filter(x => x.length > 20);
  if (!title || !body.length) throw new Error('not JSON');
  return { title, summary, body };
}
async function draftFrom(env, cand) {
  const r = await fetch(ORIGIN + cand.path, { headers: { 'user-agent': 'cedwyn-blog/1.0' } });
  if (!r.ok) return { skip: 'page ' + r.status };
  const html = await r.text();
  const ogi = (html.match(/property="og:image"[^>]*content="([^"]+)"/) || html.match(/content="([^"]+)"[^>]*property="og:image"/) || [])[1];
  const text = pageText(html).slice(0, 6000);
  if (text.length < 400) return { skip: 'too little text' };
  const sys = 'You write one short, neutral blog post for a heritage archive about Great House Farm (Tŷ Mawr), Llandough, Wales. ' +
    'Build every sentence from the wording of SOURCE, trimming but not adding: copy names, dates and numbers exactly and add nothing from elsewhere. Describe what the page contains. ' +
    'Where SOURCE gives the family\'s reading or interpretation, either leave it out or say plainly that it is the family\'s reading. ' +
    'Never accuse anyone, never judge motives, never state conclusions or verdicts; where the source raises a question, describe it as an open question. ' +
    'Do not use these words: says, said, claims, according to, hearsay, unverified, alleged, fraud, stolen, proves. Do not mention any living private person, health, addresses, phone numbers or emails. ' +
    'Reply with JSON only: {"title": "max 70 characters", "summary": "one sentence, max 200 characters", "body": ["2 or 3 short paragraphs"]}';
  const out = await env.AI.run(MODEL, { messages: [{ role: 'system', content: sys }, { role: 'user', content: 'PAGE: ' + cand.title + '\nSOURCE:\n' + text }], max_tokens: 700, temperature: 0.2 });
  const resp = out && (out.response !== undefined ? out.response : out.result);
  const raw = typeof resp === 'object' && resp ? JSON.stringify(resp) : String(resp || '');
  let j; try { j = typeof resp === 'object' && resp ? resp : looseJSON(raw); } catch (e) { return { held: { cand, raw: raw.slice(0, 1500), why: ['model reply was not JSON'] } }; }
  const body = Array.isArray(j.body) ? j.body.map(String).filter(Boolean).slice(0, 4) : [String(j.body || '')];
  const now = new Date().toISOString();
  const post = { slug: slugify(String(j.title || cand.title)) + '-' + now.slice(0, 10), title: String(j.title || '').slice(0, 90), summary: String(j.summary || '').slice(0, 240), body,
    source: cand.path, image: ogi && ogi.startsWith(ORIGIN) ? ogi : DEFAULT_IMG, date: now, tags: ['auto', cand.title], half: 'wales', auto: true, model: MODEL };
  let why = scan(post, text);
  if (why.length && !why.some(w => /^(banned|accusation|private|phone|email|postcode|street)/.test(w))) {   // one repair pass for grounding misses only
    const out2 = await env.AI.run(MODEL, { messages: [{ role: 'system', content: sys }, { role: 'user', content: 'PAGE: ' + cand.title + '\nSOURCE:\n' + text },
      { role: 'assistant', content: JSON.stringify({ title: post.title, summary: post.summary, body: post.body }) },
      { role: 'user', content: 'These parts are not in SOURCE: ' + why.join('; ') + '. Rewrite using only sentences and words taken from SOURCE. JSON only.' }], max_tokens: 700, temperature: 0.1 });
    const r2 = out2 && (out2.response !== undefined ? out2.response : out2.result);
    let j2 = null; try { j2 = typeof r2 === 'object' && r2 ? r2 : looseJSON(r2); } catch (e) { }
    if (j2 && j2.title) {
      const p2 = { ...post, title: String(j2.title).slice(0, 90), summary: String(j2.summary || '').slice(0, 240), body: Array.isArray(j2.body) ? j2.body.map(String).filter(Boolean).slice(0, 4) : [String(j2.body || '')] };
      p2.slug = slugify(p2.title) + '-' + post.date.slice(0, 10);
      const why2 = scan(p2, text);
      if (!why2.length) return { post: p2 };
      return { held: { post: p2, why: why2, first_try: why } };
    }
  }
  return why.length ? { held: { post, why } } : { post };
}
async function ping(urls) {
  const res = {};
  try {
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'cedwyn.bucklerfamily.estate', key: INDEXNOW_KEY, keyLocation: ORIGIN + '/' + INDEXNOW_KEY + '.txt', urlList: urls }) });
    res.indexnow = r.status;
  } catch (e) { res.indexnow = String(e); }
  res.websub = {};
  for (const f of ['rss.xml', 'atom.xml', 'feed.json']) {
    try { const r = await fetch(HUB, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'hub.mode=publish&hub.url=' + encodeURIComponent(BLOG + f) }); res.websub[f] = r.status; }
    catch (e) { res.websub[f] = String(e); }
  }
  return res;
}
async function autoPost(env, force) {
  const log = { at: new Date().toISOString() };
  const today = log.at.slice(0, 10);
  if (!force && (await env.BLOG.get('last_run')) === today) { log.skip = 'already ran today'; return log; }
  await env.BLOG.put('last_run', today);
  let covered = []; try { covered = JSON.parse((await env.BLOG.get('covered')) || '[]'); } catch (e) { }
  let cands = CANDIDATES; try { const o = await env.BLOG.get('candidates'); if (o) cands = JSON.parse(o); } catch (e) { }
  const seedSrc = new Set(SEED.map(p => p.source));
  const order = [...cands.filter(c => !covered.includes(c.path) && !seedSrc.has(c.path)), ...cands.filter(c => !covered.includes(c.path) && seedSrc.has(c.path))];
  if (!order.length) {   // v1.10.2: pool exhausted -> next uncovered evidence-record page from the register (no 1547/1552, no FOI pages)
    try { const rr = await fetch(ORIGIN + '/research/evidence/', { headers: { 'user-agent': 'cedwyn-blog/1.0' } }); const hh = await rr.text();
      const evs = [...new Set([...hh.matchAll(/href="(\/research\/evidence\/ev-[^"#?]+\/)/g)].map(m => m[1]))].filter(p => !covered.includes(p) && !/1547|1552|foi/i.test(p));
      for (const p of evs.slice(0, 10)) order.push({ path: p, title: 'Evidence record ' + p.split('/')[3].slice(0, 7).toUpperCase() }); log.pool = 'evidence register'; } catch (e) { log.pool_error = String(e).slice(0, 120); }
  }
  if (!order.length) { log.skip = 'every candidate page is covered'; await env.BLOG.put('log_last', JSON.stringify(log)); return log; }
  log.tries = [];
  for (const cand of order.slice(0, 3)) {
    let d; try { d = await draftFrom(env, cand); } catch (e) { d = { skip: 'error ' + String(e).slice(0, 200) }; }
    covered.push(cand.path);
    if (d.skip) { log.tries.push({ path: cand.path, skip: d.skip }); continue; }
    if (d.held) {
      let drafts = []; try { drafts = JSON.parse((await env.BLOG.get('drafts')) || '[]'); } catch (e) { }
      drafts.unshift({ at: log.at, ...d.held }); await env.BLOG.put('drafts', JSON.stringify(drafts.slice(0, 60)));
      log.tries.push({ path: cand.path, held: d.held.why }); continue;
    }
    let posts = []; try { posts = JSON.parse((await env.BLOG.get('posts')) || '[]'); } catch (e) { }
    posts.unshift(d.post); await env.BLOG.put('posts', JSON.stringify(posts));
    log.published = d.post.slug;
    log.ping = await ping([postUrl(d.post), BLOG, ...FEEDS.map(f => BLOG + f)]);
    break;
  }
  await env.BLOG.put('covered', JSON.stringify(covered));
  await env.BLOG.put('log_last', JSON.stringify(log));
  return log;
}

const TYPES = { 'rss.xml': 'application/rss+xml; charset=utf-8', 'atom.xml': 'application/atom+xml; charset=utf-8', 'feed.json': 'application/feed+json; charset=utf-8', 'news-sitemap.xml': 'application/xml; charset=utf-8' };
export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url); const path = u.pathname;
    if (path === '/blog/run' && req.method === 'POST') {
      if (!env.RUN_TOKEN || req.headers.get('x-run-token') !== env.RUN_TOKEN) return new Response('forbidden', { status: 403 });
      return Response.json(await autoPost(env, u.searchParams.get('force') === '1'));
    }
    if (path === '/blog/status' && req.headers.get('x-run-token') && req.headers.get('x-run-token') === env.RUN_TOKEN) {
      return Response.json({ last: JSON.parse((await env.BLOG.get('log_last')) || 'null'), drafts: JSON.parse((await env.BLOG.get('drafts')) || '[]').slice(0, 10), covered: JSON.parse((await env.BLOG.get('covered')) || '[]') });
    }
    // daily trigger: the account's five free cron slots are taken, so the first visit or feed poll after 07:00 UK time each day runs the auto-post
    try {
      const now = new Date(); const day = now.toISOString().slice(0, 10);
      if (now.getUTCHours() >= 7 && (await env.BLOG.get('last_run')) !== day) ctx.waitUntil(autoPost(env, false));
    } catch (e) { }
    if (path === '/sitemap.xml') {   // sitemap index for Cedwyn: the core sitemap plus the blog's news sitemap
      const now = new Date().toISOString();
      return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${ORIGIN}/sitemap-core.xml</loc></sitemap><sitemap><loc>${BLOG}news-sitemap.xml</loc><lastmod>${now}</lastmod></sitemap></sitemapindex>`, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
    }
    const name = path.replace(/^\/blog\//, '');
    if (TYPES[name]) {
      const posts = (await allPosts(env)).slice(0, 30);   // keeps each feed well under 100 KB
      const lm = new Date(Math.max(...posts.map(p => new Date(p.updated || p.date).getTime()))); lm.setUTCMilliseconds(0);
      const etag = 'W/"' + name + '-' + posts.length + '-' + lm.getTime().toString(36) + '-3"';
      const base = { 'cache-control': 'public, max-age=900', 'access-control-allow-origin': '*', 'etag': etag, 'last-modified': lm.toUTCString(), 'link': `<${HUB}>; rel="hub", <${BLOG}${name}>; rel="self"` };
      const inm = req.headers.get('if-none-match'); const ims = req.headers.get('if-modified-since');
      if ((inm && inm.split(',').map(s => s.trim()).includes(etag)) || (!inm && ims && new Date(ims).getTime() >= lm.getTime())) return new Response(null, { status: 304, headers: base });
      const body = name === 'rss.xml' ? rss(posts) : name === 'atom.xml' ? atom(posts) : name === 'feed.json' ? jsonFeed(posts) : newsSitemap(posts);
      return new Response(body, { headers: { 'content-type': TYPES[name], ...base } });
    }
    if ((path === '/blog/' || path === '/blog' || path === '/blog/index.html') && !u.searchParams.has('shell')) {
      if (path !== '/blog/') return Response.redirect(BLOG, 301);
      const posts = await allPosts(env);
      return render({ title: 'Blog · Cedwyn', desc: SITE_DESC, url: BLOG, image: SHARE_IMG }, indexMain(posts), { gauges: gauges(posts) });
    }
    const m = path.match(/^\/blog\/p\/([a-z0-9-]+)\/?$/);
    if (m) {
      const posts = await allPosts(env); const p = posts.find(x => x.slug === m[1]);
      if (!p) return fetch(req);
      if (!path.endsWith('/')) return Response.redirect(postUrl(p), 301);
      const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary, image: [postImage(p)], datePublished: p.date, dateModified: p.updated || p.date,
        mainEntityOfPage: postUrl(p), isBasedOn: srcUrl(p), author: { '@type': 'Organization', name: 'Cedwyn editors', url: ORIGIN + '/' }, publisher: { '@type': 'Organization', name: 'Cedwyn', logo: { '@type': 'ImageObject', url: APEX + '/favicon.ico' } } };
      return render({ title: p.title + ' · Cedwyn', desc: p.summary, url: postUrl(p), image: postImage(p), ld }, postMain(p), { kick: 'Blog · ' + new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' }), h1: p.title, lede: p.summary });
    }
    return fetch(req);
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(autoPost(env, false)); }
};
