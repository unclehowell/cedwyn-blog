// Blog year-page farm images: replace the one repeated weekly-card
// thumbnail with a different outdoor Great House Farm painting per
// card. Pool: 94 Garden Gallery thumbs (interiors excluded), titles
// for alt text. Deterministic shuffle seeded by the page path, so the
// page is stable between visits and no two cards share an image
// while the pool lasts. Articles with their own image are untouched:
// only the repeated src (the one used more than once) is replaced.
const FARM_ART = [["/nft-art/art/nfa-0001-t.webp", "The Quiet Stalls"], ["/nft-art/art/nfa-0013-t.webp", "Lane Under Blossom"], ["/nft-art/art/nfa-0014-t.webp", "The Yard Gate in June"], ["/nft-art/art/nfa-0015-t.webp", "Woodpile by the Old Wall"], ["/nft-art/art/nfa-0016-t.webp", "Stable Row at Noon"], ["/nft-art/art/nfa-0017-t.webp", "Foxglove Barn"], ["/nft-art/art/nfa-0018-t.webp", "The Hidden Door"], ["/nft-art/art/nfa-0019-t.webp", "Long Barn, Long Grass"], ["/nft-art/art/nfa-0020-t.webp", "Cart Track and Barrel"], ["/nft-art/art/nfa-0021-t.webp", "Field Road Home"], ["/nft-art/art/nfa-0022-t.webp", "The Last Load"], ["/nft-art/art/nfa-0023-t.webp", "Chimneys Through the Pear"], ["/nft-art/art/nfa-0024-t.webp", "Five-Arch Byre"], ["/nft-art/art/nfa-0026-t.webp", "The Gable End"], ["/nft-art/art/nfa-0027-t.webp", "Pigs in the Orchard"], ["/nft-art/art/nfa-0028-t.webp", "Pasture Before the Pines"], ["/nft-art/art/nfa-0029-t.webp", "The Barn Door, Evening"], ["/nft-art/art/nfa-0030-t.webp", "Grazing Under the Oaks"], ["/nft-art/art/nfa-0031-t.webp", "Gateposts and Hawthorn"], ["/nft-art/art/nfa-0032-t.webp", "The Old Porch"], ["/nft-art/art/nfa-0033-t.webp", "Twin Chimneys"], ["/nft-art/art/nfa-0034-t.webp", "Who Waits at the Gate"], ["/nft-art/art/nfa-0035-t.webp", "Lime-Washed House"], ["/nft-art/art/nfa-0036-t.webp", "Knot Garden Path"], ["/nft-art/art/nfa-0037-t.webp", "The Box Hedges"], ["/nft-art/art/nfa-0038-t.webp", "Parterre and Porch"], ["/nft-art/art/nfa-0039-t.webp", "Cottage Corner"], ["/nft-art/art/nfa-0040-t.webp", "Bend in the Track"], ["/nft-art/art/nfa-0041-t.webp", "The Long Range"], ["/nft-art/art/nfa-0042-t.webp", "Open Cart Shed"], ["/nft-art/art/nfa-0043-t.webp", "Lane to the Paddock"], ["/nft-art/art/nfa-0044-t.webp", "The Visitor's Car"], ["/nft-art/art/nfa-0045-t.webp", "Tractor at Rest"], ["/nft-art/art/nfa-0048-t.webp", "Through the Garden Gate"], ["/nft-art/art/nfa-0049-t.webp", "Hayloft Meadow"], ["/nft-art/art/nfa-0050-t.webp", "The Chapel Walls"], ["/nft-art/art/nfa-0051-t.webp", "Tractor by the Barn"], ["/nft-art/art/nfa-0052-t.webp", "The Hay Rake"], ["/nft-art/art/nfa-0053-t.webp", "The Border in Flower"], ["/nft-art/art/nfa-0054-t.webp", "Behind the Dry-Stone Wall"], ["/nft-art/art/nfa-0055-t.webp", "Barn End and Meadow"], ["/nft-art/art/nfa-0056-t.webp", "Pine and Pear"], ["/nft-art/art/nfa-0057-t.webp", "The Porch Door"], ["/nft-art/art/nfa-0061-t.webp", "From the Veranda"], ["/nft-art/art/nfa-0062-t.webp", "Blossom Over the Border"], ["/nft-art/art/nfa-0063-t.webp", "The Garden Shed"], ["/nft-art/art/nfa-0064-t.webp", "The Lawn Through the Arch"], ["/nft-art/art/nfa-0065-t.webp", "Inside the Crown"], ["/nft-art/art/nfa-0066-t.webp", "The Sunken Garden"], ["/nft-art/art/nfa-0067-t.webp", "Water Butt and Shed"], ["/nft-art/art/nfa-0076-t.webp", "The House Over the Hedge"], ["/nft-art/art/nfa-0085-t.webp", "The Lane by the Wall"], ["/nft-art/art/nfa-0086-t.webp", "The Little Porch"], ["/nft-art/art/nfa-0090-t.webp", "Below the Chapel Windows"], ["/nft-art/art/nfa-0091-t.webp", "The Orchard Border"], ["/nft-art/art/nfa-0092-t.webp", "White Gable, White Blossom"], ["/nft-art/art/nfa-0093-t.webp", "The Village Track"], ["/nft-art/art/nfa-0094-t.webp", "The Long Farmhouse"], ["/nft-art/art/nfa-0095-t.webp", "The Road by the House"], ["/nft-art/art/nfa-0096-t.webp", "The Hillside Orchard"], ["/nft-art/art/nfa-0097-t.webp", "The Orchard Dog"], ["/nft-art/art/nfa-0098-t.webp", "The Green Saloon"], ["/nft-art/art/nfa-0101-t.webp", "Pony and Cart"], ["/nft-art/art/nfa-0104-t.webp", "The Walled Garden Plan"], ["/nft-art/art/nfa-0106-t.webp", "The Churchyard Meadow"], ["/nft-art/art/nfa-0108-t.webp", "The White Van"], ["/nft-art/art/nfa-0109-t.webp", "The Barrow by the Barn"], ["/nft-art/art/nfa-0113-t.webp", "The Old Cart"], ["/nft-art/art/nfa-0114-t.webp", "Two Barns Beyond the Meadow"], ["/nft-art/art/nfa-0115-t.webp", "The Bend by the Cottages"], ["/nft-art/art/nfa-0116-t.webp", "The Granary Barn"], ["/nft-art/art/nfa-0117-t.webp", "Cartwheel Row"], ["/nft-art/art/nfa-0119-t.webp", "The Flagstone Walk"], ["/nft-art/art/nfa-0120-t.webp", "The Maze Garden"], ["/nft-art/art/nfa-0121-t.webp", "By the Churchyard Wall"], ["/nft-art/art/nfa-0122-t.webp", "The Gabled Porch"], ["/nft-art/art/nfa-0123-t.webp", "The Narrow Garden Path"], ["/nft-art/art/nfa-0124-t.webp", "The Great Tree"], ["/nft-art/art/nfa-0125-t.webp", "Rainbow Over the Valley"], ["/nft-art/art/nfa-0126-t.webp", "The Cottage Gable"], ["/nft-art/art/nfa-0133-t.webp", "The Blossom Lawn"], ["/nft-art/art/nfa-0134-t.webp", "The Car by the Church"], ["/nft-art/art/nfa-0135-t.webp", "The Grey Tractor"], ["/nft-art/art/nfa-0136-t.webp", "The Meadow Lawn"], ["/nft-art/art/nfa-0140-t.webp", "The Farmhouse Lane"], ["/nft-art/art/nfa-0141-t.webp", "The Long Cottage"], ["/nft-art/art/nfa-0142-t.webp", "The Spaniel's Garden"], ["/nft-art/art/nfa-0144-t.webp", "The Terrace Steps"], ["/nft-art/art/nfa-0150-t.webp", "The Blue Van and Trailer"], ["/nft-art/art/nfa-0151-t.webp", "The Piebald Pony"], ["/nft-art/art/nfa-0154-t.webp", "The Road Past the Farm"], ["/nft-art/art/nfa-0155-t.webp", "Horse and Trap"], ["/nft-art/art/nfa-0157-t.webp", "The Farmhouse Over the Wall"], ["/nft-art/art/nfa-0158-t.webp", "The Trailer by the Wall"]];

function seededShuffle(list, seedText) {
  let h = 2166136261;
  for (const c of seedText) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function farmImages(html, path) {
  const srcs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m => m[1]);
  const counts = {};
  for (const s of srcs) counts[s] = (counts[s] || 0) + 1;
  const repeated = Object.keys(counts).filter(s => counts[s] > 1);
  if (!repeated.length || !FARM_ART.length) return html;
  const pool = seededShuffle(FARM_ART, path);
  let next = 0;
  return html.replace(/<img([^>]*?)src="([^"]+)"([^>]*?)>/g, (tag, pre, src, post) => {
    if (!repeated.includes(src) || next >= pool.length) return tag;
    const [thumb, title] = pool[next++];
    const alt = `${title}, a painting of Great House Farm from the Garden Gallery`;
    const attrs = (pre + post).replace(/\salt="[^"]*"/, '');
    return `<img${attrs} src="${thumb}" alt="${alt.replace(/"/g, '&quot;')}">`;
  });
}
