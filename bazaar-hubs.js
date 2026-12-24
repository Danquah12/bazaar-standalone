// ═══ BAZAAR MULTI-HUB CONTROLLER (Holiday, Beauty, Fashion, Auto, Haul, Ranked, Music, AudioBooks, Registry) ═══
window._bzrBeautySub = 'all';
window._bzrFashionSub = 'all';
window._bzrMiniLookup = [];
window._bzrAudioLookup = [];
window._bzrRankedMode = 'best';
window._bzrNrPages = { tech: 1, home: 1, threads: 1, holiday: 1, beauty: 1, vault: 1 };

function _bzrRememberMiniProducts(list) {
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts(list || []);
  (list || []).forEach(p => {
    if (p && p.id && !window._bzrMiniLookup.some(x => String(x.id) === String(p.id))) {
      window._bzrMiniLookup.push(p);
    }
  });
}

function _bzrOpenMiniProduct(id) {
  const found = window._bzrMiniLookup.find(p => String(p.id) === String(id));
  if (found && typeof _rememberRealProducts === 'function') _rememberRealProducts([found]);
  if (typeof viewProduct === 'function') viewProduct(id);
}

function _bzrQuickBuyMini(id) {
  const prod = window._bzrMiniLookup.find(p => String(p.id) === String(id));
  if (!prod) return;
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts([prod]);
  if (typeof buyNow === 'function') buyNow(prod.id, prod.name || prod.title);
}

function _bzrRenderMiniShelf(containerId, items, showLightningTimer) {
  const el = document.getElementById(containerId);
  if (!el) return;
  _bzrRememberMiniProducts(items);
  if (!items || !items.length) {
    el.innerHTML = '<div style="font-size:12px;color:#6b655e;padding:8px">No matching items loaded right now — explore All Departments below.</div>';
    return;
  }
  el.innerHTML = items.map((p, idx) => {
    const img = _bzrEscapeHtml(p.img || p.image || '');
    const title = _bzrEscapeHtml(p.name || p.title || 'Bazaar Item');
    const numPrice = typeof _bbNumericPrice === 'function' ? _bbNumericPrice(p) : Number(p.numeric_price || 0);
    const priceStr = (typeof p.price === 'string' && p.price) ? _bzrEscapeHtml(p.price) : ('$' + numPrice.toFixed(2));
    const oldNum = parseFloat(String(p.old_price || '0').replace(/[$,]/g, '')) || 0;
    const pct = (oldNum > numPrice && numPrice > 0) ? Math.round(((oldNum - numPrice) / oldNum) * 100) : (Number(p.discount_pct || 0) || 0);
    const pid = _bzrEscapeHtml(String(p.id || ''));
    const stats = typeof _bzrCardStats === 'function' ? _bzrCardStats(p.id || title) : { score: '4.7', reviews: 120 + idx * 17 };
    return '<div class="bzr-mini-card" data-pid="' + pid + '" onclick="_bzrOpenMiniProduct(this.getAttribute(\'data-pid\'))">'
      + (img ? '<img src="' + img + '" alt="" loading="lazy">' : '<div style="height:126px;display:flex;align-items:center;justify-content:center;font-size:36px;background:#fff;border-radius:8px;margin-bottom:8px">🛍️</div>')
      + (pct >= 5 ? '<div style="margin-bottom:4px"><span style="background:#b9382c;color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px">' + pct + '% off</span>' + (showLightningTimer ? ' <span style="font-size:10px;color:#b9382c;font-weight:700">Ends <span class="bzr-countdown-clock">08:23:10</span></span>' : '') + '</div>' : '')
      + '<div style="font-size:12px;font-weight:600;color:#1c1917;line-height:1.3;height:32px;overflow:hidden">' + title + '</div>'
      + '<div style="font-size:11px;color:#d97706;margin-top:4px">★ ' + _bzrEscapeHtml(String(stats.score)) + ' <span style="color:#6b655e">(' + _bzrEscapeHtml(String(stats.reviews)) + ')</span></div>'
      + '<div style="margin-top:auto;padding-top:6px;display:flex;align-items:baseline;gap:6px"><strong style="font-size:14px;color:#1c1917">' + priceStr + '</strong>'
      + (p.old_price ? '<span style="font-size:11px;color:#78716c;text-decoration:line-through">' + _bzrEscapeHtml(p.old_price) + '</span>' : '')
      + '</div>'
      + '<div style="display:flex;gap:5px;margin-top:7px">'
      + '<button data-pid="' + pid + '" onclick="event.stopPropagation();_bzrHaulQuickAdd(this.getAttribute(\'data-pid\'))" style="flex:1;background:#fff;border:1px solid rgba(28,25,23,.18);color:#1c1917;border-radius:6px;padding:5px 4px;font-size:10.5px;font-weight:700;cursor:pointer">+ Cart</button>'
      + '<button data-pid="' + pid + '" onclick="event.stopPropagation();_bzrQuickBuyMini(this.getAttribute(\'data-pid\'))" style="flex:1;background:#1c1917;color:#fff;border:none;border-radius:6px;padding:5px 4px;font-size:10.5px;font-weight:700;cursor:pointer">Buy</button>'
      + '</div></div>';
  }).join('');
}

function _bzrHideFullHubs() {
  ['bzrDeptHub', 'bzrHaulHub', 'bzrGamingHub', 'bzrNewReleasesHub', 'bzrMusicHub', 'bzrAudioBooksHub', 'bzrBooksHub', 'bzrRegistryHub'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  const shell = document.querySelector('main.bb-shell');
  if (shell) shell.style.display = 'flex';
}

window._bzrDeptSwatches = {};
window._bzrDeptActiveGroup = 'all';
window._bzrDeptActiveDrawerFacet = 'all';
window._bzrDeptFacets = {
  sort: 'featured',
  category: [],
  occasion: [],
  gender: [],
  ageRange: [],
  sizeRange: [],
  size: [],
  brand: [],
  material: [],
  style: [],
  price: [],
  region: [],
  delivery: []
};

const _BZR_DEPT_GROUP_LABELS = {
  sweaters: 'Sweaters',
  outerwear: 'Coats & Jackets',
  menswear: 'Menswear',
  footwear: 'Boots & Shoes',
  activewear: 'Activewear',
  kitchen: 'Kitchen',
  home_cozy: 'Home & Bath',
  beauty: 'Beauty',
  jewelry_watches: 'Jewelry & Watches',
  holiday_home: 'Holiday & Family'
};

function _bzrInferCatalogFacets(item) {
  if (!item) return null;
  if (item._deptNormalized) return item;
  const n = String(item.name || item.title || '').toLowerCase();
  const c = String(item.cat || '').toLowerCase();
  let grp = item.deptGroup || '';
  if (!grp) {
    if (/(sweater|cardigan|pullover|knit|mockneck|crewneck)/i.test(n)) grp = 'sweaters';
    else if (/(coat|jacket|puffer|parka|shacket|vest|trench|outerwear|hoodie)/i.test(n)) grp = 'outerwear';
    else if (/(blazer|suit|poplin|dress shirt|menswear|chino|tie|mens|men's)/i.test(n)) grp = 'menswear';
    else if (/(boot|shoe|sneaker|chukka|loafer|heel|slipper)/i.test(n)) grp = 'footwear';
    else if (c === 'arena' || /(running|gym|yoga|athletic|fleece|activewear|sport)/i.test(n)) grp = 'activewear';
    else if (/(kitchen|cooker|air fryer|blender|mixer|coffee|espresso|kettle|pot|pan)/i.test(n)) grp = 'kitchen';
    else if (c === 'home' || /(towel|throw|blanket|pillow|sheet|bed|bath|lamp|rug)/i.test(n)) grp = 'home_cozy';
    else if (c === 'beauty' || /(serum|cleanser|skin|cream|makeup|lip|perfume|mask|lotion)/i.test(n)) grp = 'beauty';
    else if (c === 'icebox' || /(watch|necklace|ring|bracelet|earring|gold|diamond|jewelry|pendant)/i.test(n)) grp = 'jewelry_watches';
    else if (c === 'holiday' || /(holiday|christmas|tree|pajama|stocking|ornament|festive)/i.test(n)) grp = 'holiday_home';
    else grp = 'home_cozy';
  }
  const num = Number(item.numeric_price) || _bbNumericPrice(item.price) || 29.99;
  const gList = Array.isArray(item.gender) ? item.gender : (
    /\b(women|woman|ladies)\b/i.test(n) ? ['Womens'] :
    /\b(men|man|men's)\b/i.test(n) ? ['Mens'] :
    /\b(boy|boys)\b/i.test(n) ? ['Boys'] :
    /\b(girl|girls)\b/i.test(n) ? ['Girls'] : ['Gender Neutral']
  );
  const ageList = Array.isArray(item.ageRange) ? item.ageRange : (
    /\b(kids|kid|boy|girl|toddler|youth)\b/i.test(n) ? ['Kids', 'Tween'] : ['Adult']
  );
  const occList = Array.isArray(item.occasions) ? item.occasions : (
    grp === 'holiday_home' ? ['Holiday & Festive', 'Home & Lounge', 'Gift Ready'] :
    grp === 'activewear' ? ['Active & Gym', 'Casual'] :
    grp === 'menswear' ? ['Work & Tailored', 'Holiday & Festive'] :
    grp === 'sweaters' || grp === 'outerwear' ? ['Cold Weather', 'Casual'] : ['Casual', 'Gift Ready']
  );
  const mat = item.material || (
    /(denim|trucker|jean)/i.test(n) ? 'Denim' :
    /(faux fur|plush fur)/i.test(n) ? 'Faux Fur' :
    /(sherpa|pebbled)/i.test(n) ? 'Sherpa' :
    /(leather|chukka|chelsea|moto)/i.test(n) ? 'Leather' :
    /(nylon|bomber|windbreaker)/i.test(n) ? 'Nylon' :
    /(puffer|parka|quilted|poly)/i.test(n) ? 'Polyester' :
    /(fleece|plush|throw|microfleece)/i.test(n) ? 'Fleece' :
    /(wool|fair isle|blazer|overcoat|trench)/i.test(n) ? 'Wool & Wool Blend' :
    /(mixed-media|cotton blend|stretch)/i.test(n) ? 'Cotton Blend' :
    /(stainless|steel|cooker|kettle)/i.test(n) ? 'Stainless Steel' :
    /(gold|diamond|pendant)/i.test(n) ? '14K Gold Plate' :
    /(serum|botanical|cleanser|skin)/i.test(n) ? 'Botanical' : 'Cotton'
  );
  const srList = Array.isArray(item.sizeRange) ? item.sizeRange : (
    (c === 'threads' || grp === 'sweaters' || grp === 'outerwear' || grp === 'menswear') ? ['Regular'] : ['One Size']
  );
  const szList = Array.isArray(item.sizes) ? item.sizes : (
    (c === 'threads' || grp === 'sweaters' || grp === 'outerwear' || grp === 'menswear') ? ['S', 'M', 'L', 'XL'] : ['One Size']
  );
  const st = item.style || (grp === 'outerwear' ? 'Heavyweight Warmth' : grp === 'sweaters' ? 'Casual Knit' : grp === 'menswear' ? 'Tailored' : 'Everyday Home');
  const promoPct = num >= 50 ? 'WINTER15' : 'CLIP10';
  const promoNum = num >= 50 ? +(num * 0.85).toFixed(2) : +(num * 0.90).toFixed(2);
  return Object.assign({}, item, {
    _deptNormalized: true,
    deptGroup: grp,
    brand: item.brand || item.supplier || 'Bazaar Direct',
    numeric_price: num,
    price: item.price || ('$' + num.toFixed(2)),
    promoCode: item.promoCode || promoPct,
    promoPrice: item.promoPrice || ('$' + promoNum.toFixed(2)),
    origPrice: item.origPrice || ('$' + (num * 1.45).toFixed(2)),
    rating: Number(item.rating) || 4.7,
    reviews: Number(item.reviews) || 124,
    swatches: Array.isArray(item.swatches) && item.swatches.length ? item.swatches : [{ name: 'Classic', hex: '#374151' }, { name: 'Burgundy', hex: '#6e0d3a' }],
    occasions: occList,
    gender: gList,
    ageRange: ageList,
    sizeRange: srList,
    sizes: szList,
    material: mat,
    style: st,
    regionCode: item.regionCode || 'NA',
    originCountry: item.originCountry || 'US',
    originLabel: item.originLabel || '🇺🇸 USA',
    bestSeller: item.bestSeller !== undefined ? item.bestSeller : (item.badge === 'hot'),
    freePickup: item.freePickup !== false,
    fastDelivery: item.fastDelivery !== false
  });
}

const _BZR_REGION_NAMES = {
  NA: 'North America',
  EU: 'Europe',
  AF: 'Africa',
  ME: 'Middle East',
  APAC: 'Asia-Pacific',
  LATAM: 'Latin America'
};

function _bzrDeptPriceFmt(usdInput) {
  return (window.BZR_GLOBAL && typeof window.BZR_GLOBAL.formatPrice === 'function')
    ? window.BZR_GLOBAL.formatPrice(usdInput)
    : String(usdInput || '');
}

function _bzrDeptTr(key, fallback) {
  return (window.BZR_GLOBAL && typeof window.BZR_GLOBAL.t === 'function')
    ? window.BZR_GLOBAL.t(key)
    : fallback;
}

function _bzrGetDeptPool(groupKey) {
  const key = groupKey || 'all';
  const seen = new Set();
  const allItems = [];
  const gWorld = (window.BZR_GLOBAL && Array.isArray(window.BZR_GLOBAL.WORLD_PRODUCTS)) ? window.BZR_GLOBAL.WORLD_PRODUCTS : [];
  [...gWorld, ..._BZR_DEPT_CATALOG].forEach(p => {
    const norm = _bzrInferCatalogFacets(p);
    if (norm && !seen.has(norm.id)) {
      seen.add(norm.id);
      allItems.push(norm);
    }
  });
  if (typeof getRealCatalogPool === 'function') {
    const realPool = getRealCatalogPool() || [];
    for (let i = 0; i < realPool.length && allItems.length < 160; i++) {
      const rp = realPool[i];
      if (!rp || !rp.id || seen.has(rp.id)) continue;
      if (!['threads', 'home', 'beauty', 'icebox', 'arena', 'holiday'].includes(String(rp.cat || '').toLowerCase())) continue;
      const norm = _bzrInferCatalogFacets(rp);
      if (norm) {
        seen.add(norm.id);
        allItems.push(norm);
      }
    }
  }
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts(allItems);
  if (key === 'under15') return allItems.filter(p => Number(p.numeric_price) <= 15);
  if (key === 'under25') return allItems.filter(p => Number(p.numeric_price) <= 25);
  if (key === 'family') return allItems.filter(p => p.deptGroup === 'holiday_home' || p.deptGroup === 'home_cozy');
  if (key !== 'all') return allItems.filter(p => p.deptGroup === key);
  return allItems;
}

function _bzrDeptPriceBucket(num) {
  if (num < 15) return 'Under $15';
  if (num < 25) return '$15 – $25';
  if (num <= 50) return '$25 – $50';
  return '$50 & Up';
}

function _bzrApplyDeptFacets(list, skipFacet) {
  const f = window._bzrDeptFacets;
  return list.filter(p => {
    if (skipFacet !== 'category' && f.category.length) {
      if (!f.category.includes(_BZR_DEPT_GROUP_LABELS[p.deptGroup] || p.deptGroup)) return false;
    }
    if (skipFacet !== 'occasion' && f.occasion.length) {
      if (!f.occasion.some(v => (p.occasions || []).includes(v))) return false;
    }
    if (skipFacet !== 'gender' && f.gender.length) {
      if (!f.gender.some(v => (p.gender || []).includes(v))) return false;
    }
    if (skipFacet !== 'ageRange' && f.ageRange.length) {
      if (!f.ageRange.some(v => (p.ageRange || []).includes(v))) return false;
    }
    if (skipFacet !== 'sizeRange' && f.sizeRange.length) {
      if (!f.sizeRange.some(v => (p.sizeRange || []).includes(v))) return false;
    }
    if (skipFacet !== 'size' && f.size.length) {
      if (!f.size.some(v => (p.sizes || []).includes(v))) return false;
    }
    if (skipFacet !== 'brand' && f.brand.length) {
      if (!f.brand.includes(p.brand)) return false;
    }
    if (skipFacet !== 'material' && f.material.length) {
      if (!f.material.includes(p.material)) return false;
    }
    if (skipFacet !== 'style' && f.style.length) {
      if (!f.style.includes(p.style)) return false;
    }
    if (skipFacet !== 'price' && f.price.length) {
      if (!f.price.includes(_bzrDeptPriceBucket(Number(p.numeric_price) || 0))) return false;
    }
    if (skipFacet !== 'region' && f.region && f.region.length) {
      const rName = _BZR_REGION_NAMES[p.regionCode] || 'North America';
      const activeC = window.BZR_GLOBAL && window.BZR_GLOBAL.getCountry ? window.BZR_GLOBAL.getCountry() : null;
      const matchesLocal = activeC && (p.originCountry === activeC.code || p.regionCode === activeC.region);
      const hit = f.region.includes(rName) || (f.region.includes('Local Country Picks') && matchesLocal);
      if (!hit) return false;
    }
    if (skipFacet !== 'delivery' && f.delivery.length) {
      if (f.delivery.includes('Fast Courier') && !p.fastDelivery) return false;
      if (f.delivery.includes('Free Pickup') && !p.freePickup) return false;
    }
    return true;
  });
}

function _bzrSortDeptItems(list) {
  const mode = (window._bzrDeptFacets && window._bzrDeptFacets.sort) || 'featured';
  const copy = [...list];
  if (mode === 'featured') {
    const activeC = window.BZR_GLOBAL && window.BZR_GLOBAL.getCountry ? window.BZR_GLOBAL.getCountry() : null;
    if (activeC && activeC.code !== 'US') {
      copy.sort((a, b) => {
        const aScore = a.originCountry === activeC.code ? 2 : a.regionCode === activeC.region ? 1 : 0;
        const bScore = b.originCountry === activeC.code ? 2 : b.regionCode === activeC.region ? 1 : 0;
        return bScore - aScore;
      });
    }
  } else if (mode === 'bestsellers') copy.sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0) || (b.reviews || 0) - (a.reviews || 0));
  else if (mode === 'price_asc') copy.sort((a, b) => (a.numeric_price || 0) - (b.numeric_price || 0));
  else if (mode === 'price_desc') copy.sort((a, b) => (b.numeric_price || 0) - (a.numeric_price || 0));
  else if (mode === 'rating') copy.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0));
  else if (mode === 'reviews') copy.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  return copy;
}

function bzrOpenDeptHub(initialFilter) {
  const scEl = document.getElementById('bzrSearchScope');
  if (scEl) scEl.value = 'dept';
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts(_BZR_DEPT_CATALOG);
  _bzrShowOnlyFullHub('bzrDeptHub');
  bzrDeptRenderCarousel();
  bzrDeptRenderVisualStrip();
  bzrDeptFilter(initialFilter || 'all', Boolean(initialFilter && initialFilter !== 'all'));
}

function bzrDeptClipPromo(code) {
  try { localStorage.setItem('bzrActiveCoupon', code); } catch (_) {}
  if (typeof showBzrToast === 'function') {
    showBzrToast('🏷️ Coupon ' + code + ' clipped — auto-applied in Checkout!', '#6e0d3a');
  }
}

function bzrDeptScrollCarousel(dir) {
  const row = document.getElementById('bzrDeptCarouselRow');
  if (!row) return;
  row.scrollBy({ left: dir * 460, behavior: 'smooth' });
}

function bzrDeptSelectSwatch(prodId, swatchName, btnEl) {
  window._bzrDeptSwatches[prodId] = swatchName;
  const wrap = btnEl && btnEl.parentNode;
  if (wrap) {
    wrap.querySelectorAll('.bzr-dept-swatch').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
  const lbl = document.getElementById('bzrDeptSwLbl-' + prodId);
  if (lbl) lbl.textContent = swatchName;
}

function bzrDeptAddToCart(prodId) {
  const pool = _bzrGetDeptPool('all');
  const p = pool.find(x => x.id === prodId) || _BZR_DEPT_CATALOG.find(x => x.id === prodId);
  if (!p) return;
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts([p]);
  const chosenColor = window._bzrDeptSwatches[prodId];
  const fullName = chosenColor ? (p.name + ' (' + chosenColor + ')') : p.name;
  if (typeof addToCart === 'function') addToCart(p.id, fullName);
}

function bzrDeptGoNativeCat(catKey) {
  bzrExitFullHub();
  const el = document.querySelector('.cat[data-cat="' + catKey + '"]');
  if (typeof filterCat === 'function') filterCat(el, catKey);
}

function bzrDeptRenderVisualStrip() {
  const el = document.getElementById('bzrDeptVisualStrip');
  if (!el) return;
  const f = window._bzrDeptFacets;
  const tiles = [
    { key: 'gender:Womens', label: "Women's", img: 'https://bazaar-standalone.vercel.app/brand/dept/dept-sweater-model.jpg', active: f.gender.includes('Womens') },
    { key: 'gender:Mens', label: "Men's", img: 'https://bazaar-standalone.vercel.app/brand/dept/dept-mens-tailored.jpg', active: f.gender.includes('Mens') },
    { key: 'ageRange:Kids', label: "Kids' & Tween", img: 'https://bazaar-standalone.vercel.app/brand/dept/dept-family-holiday.jpg', active: f.ageRange.includes('Kids') },
    { key: 'sizeRange:Big & Tall', label: 'Big & Tall', img: 'https://bazaar-standalone.vercel.app/brand/dept/dept-mens-tailored.jpg', active: f.sizeRange.includes('Big & Tall') },
    { key: 'group:outerwear', label: 'Coats & Cold Gear', img: 'https://bazaar-standalone.vercel.app/brand/dept/dept-jackets-rack.jpg', active: window._bzrDeptActiveGroup === 'outerwear' },
    { key: 'group:footwear', label: 'Boots & Shoes', img: 'https://bazaar-standalone.vercel.app/brand/dept/dept-boots-flatlay.jpg', active: window._bzrDeptActiveGroup === 'footwear' }
  ];
  el.innerHTML = tiles.map(t => `
    <button type="button" class="bzr-dept-vtile ${t.active ? 'active' : ''}" onclick="bzrDeptClickVisualTile('${t.key}')">
      <img src="${t.img}" alt="${_bzrEscapeHtml(t.label)}"/>
      <div class="bzr-dept-vtile-lbl">${_bzrEscapeHtml(t.label)}</div>
    </button>
  `).join('');
}

function bzrDeptClickVisualTile(token) {
  const parts = String(token || '').split(':');
  const kind = parts[0];
  const val = parts[1];
  if (kind === 'group') {
    const next = window._bzrDeptActiveGroup === val ? 'all' : val;
    bzrDeptFilter(next, false);
  } else {
    bzrDeptToggleFacetVal(kind, val);
  }
}

function bzrDeptToggleFacetVal(facetKey, val) {
  if (!window._bzrDeptFacets) return;
  const arr = window._bzrDeptFacets[facetKey];
  if (!Array.isArray(arr)) return;
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(val);
  bzrDeptRenderVisualStrip();
  bzrDeptFilter(window._bzrDeptActiveGroup, false);
  const drawer = document.getElementById('bzrDeptFilterDrawer');
  if (drawer && drawer.classList.contains('open')) {
    const q = document.getElementById('bzrDeptDrawerSearchInp')?.value || '';
    bzrDeptRenderDrawer(q);
  }
}

function bzrDeptSetSort(sortVal) {
  window._bzrDeptFacets.sort = sortVal || 'featured';
  bzrDeptFilter(window._bzrDeptActiveGroup, false);
  const drawer = document.getElementById('bzrDeptFilterDrawer');
  if (drawer && drawer.classList.contains('open')) bzrDeptRenderDrawer('');
}

function bzrDeptClearAllFilters(keepDrawerOpen) {
  window._bzrDeptFacets = {
    sort: 'featured',
    category: [],
    occasion: [],
    gender: [],
    ageRange: [],
    sizeRange: [],
    size: [],
    brand: [],
    material: [],
    style: [],
    price: [],
    region: [],
    delivery: []
  };
  bzrDeptRenderVisualStrip();
  bzrDeptFilter('all', false);
  if (keepDrawerOpen) bzrDeptRenderDrawer('');
  else bzrDeptCloseFacet();
}

function bzrDeptOpenFacet(facetKey) {
  window._bzrDeptActiveDrawerFacet = facetKey || 'all';
  const drawer = document.getElementById('bzrDeptFilterDrawer');
  const backdrop = document.getElementById('bzrDeptDrawerBackdrop');
  if (backdrop) backdrop.classList.add('open');
  if (drawer) drawer.classList.add('open');
  bzrDeptRenderDrawer('');
}

function bzrDeptCloseFacet() {
  const drawer = document.getElementById('bzrDeptFilterDrawer');
  const backdrop = document.getElementById('bzrDeptDrawerBackdrop');
  if (drawer) drawer.classList.remove('open');
  if (backdrop) backdrop.classList.remove('open');
}

function _bzrGetFacetOptionCounts(facetKey, basePool) {
  const f = window._bzrDeptFacets;
  const filteredOthers = _bzrApplyDeptFacets(basePool, facetKey);
  const map = new Map();
  const inc = (v) => { if (v) map.set(v, (map.get(v) || 0) + 1); };
  filteredOthers.forEach(p => {
    if (facetKey === 'category') inc(_BZR_DEPT_GROUP_LABELS[p.deptGroup] || p.deptGroup);
    else if (facetKey === 'occasion') (p.occasions || []).forEach(inc);
    else if (facetKey === 'gender') (p.gender || []).forEach(inc);
    else if (facetKey === 'ageRange') (p.ageRange || []).forEach(inc);
    else if (facetKey === 'sizeRange') (p.sizeRange || []).forEach(inc);
    else if (facetKey === 'size') (p.sizes || []).forEach(inc);
    else if (facetKey === 'brand') inc(p.brand);
    else if (facetKey === 'material') inc(p.material);
    else if (facetKey === 'style') inc(p.style);
    else if (facetKey === 'price') inc(_bzrDeptPriceBucket(Number(p.numeric_price) || 0));
    else if (facetKey === 'region') {
      inc(_BZR_REGION_NAMES[p.regionCode] || 'North America');
      const activeC = window.BZR_GLOBAL && window.BZR_GLOBAL.getCountry ? window.BZR_GLOBAL.getCountry() : null;
      if (activeC && (p.originCountry === activeC.code || p.regionCode === activeC.region)) inc('Local Country Picks');
    }
  });
  const activeVals = Array.isArray(f[facetKey]) ? f[facetKey] : [];
  activeVals.forEach(v => { if (!map.has(v)) map.set(v, 0); });
  return Array.from(map.entries()).map(([val, count]) => ({ val, count }));
}

function bzrDeptRenderDrawer(searchText) {
  const facetKey = window._bzrDeptActiveDrawerFacet || 'all';
  const titleMap = {
    all: 'All Filters',
    sort: 'Sort',
    category: 'Category',
    occasion: 'Occasion',
    gender: 'Gender',
    ageRange: 'Age Range',
    sizeRange: 'Size Range',
    size: 'Size',
    brand: 'Brand',
    material: 'Material',
    style: 'Warmth / Style',
    price: 'Price',
    region: _bzrDeptTr('worldRegion', '🌍 World Region')
  };
  const titleEl = document.getElementById('bzrDeptDrawerTitle');
  if (titleEl) titleEl.textContent = titleMap[facetKey] || 'Filter';

  const basePool = _bzrGetDeptPool(window._bzrDeptActiveGroup);
  const currentMatches = _bzrApplyDeptFacets(basePool, null);
  const showBtn = document.getElementById('bzrDeptDrawerShowBtn');
  if (showBtn) showBtn.textContent = `Show ${currentMatches.length} Item${currentMatches.length === 1 ? '' : 's'}`;

  const bodyEl = document.getElementById('bzrDeptDrawerBody');
  if (!bodyEl) return;
  const q = String(searchText || '').trim().toLowerCase();

  const sortOpts = [
    { val: 'featured', label: 'Featured' },
    { val: 'bestsellers', label: 'Best Sellers' },
    { val: 'price_asc', label: 'Price: Low to High' },
    { val: 'price_desc', label: 'Price: High to Low' },
    { val: 'rating', label: 'Top Rated' },
    { val: 'reviews', label: 'Most Reviewed' }
  ];

  if (facetKey === 'sort') {
    bodyEl.innerHTML = sortOpts.map(o => {
      const checked = (window._bzrDeptFacets.sort || 'featured') === o.val;
      return `<label class="bzr-dept-drawer-opt"><span style="display:flex;align-items:center;gap:10px"><input type="radio" name="bzrDeptSortRadio" ${checked ? 'checked' : ''} onchange="bzrDeptSetSort('${o.val}')"/> <span style="font-weight:${checked ? '800' : '600'}">${o.label}</span></span></label>`;
    }).join('');
    return;
  }

  const renderChecklist = (fKey) => {
    const opts = _bzrGetFacetOptionCounts(fKey, basePool).filter(o => !q || o.val.toLowerCase().includes(q));
    if (!opts.length) return `<div style="font-size:12.5px;color:#78716c;padding:10px 0">No matching options</div>`;
    const activeVals = window._bzrDeptFacets[fKey] || [];
    return opts.map(o => {
      const checked = activeVals.includes(o.val);
      const safeVal = _bzrEscapeHtml(o.val).replace(/'/g, "\\'");
      return `<label class="bzr-dept-drawer-opt">
        <span style="display:flex;align-items:center;gap:10px">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="bzrDeptToggleFacetVal('${fKey}','${safeVal}')"/>
          <span style="font-weight:${checked ? '800' : '500'}">${_bzrEscapeHtml(o.val)}</span>
        </span>
        <span style="font-size:12px;color:#57534e;font-weight:600">${o.count.toLocaleString()}</span>
      </label>`;
    }).join('');
  };

  if (facetKey === 'all') {
    const groups = ['region', 'category', 'gender', 'ageRange', 'sizeRange', 'size', 'occasion', 'style', 'material', 'brand', 'price'];
    bodyEl.innerHTML = `
      <input id="bzrDeptDrawerSearchInp" class="bzr-dept-drawer-search" placeholder="Search filter options…" value="${_bzrEscapeHtml(searchText || '')}" oninput="bzrDeptRenderDrawer(this.value)"/>
      <div style="margin-bottom:14px">
        <div style="font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:.05em;color:#6e0d3a;margin-bottom:6px">Sort</div>
        ${sortOpts.map(o => `<label class="bzr-dept-drawer-opt"><span style="display:flex;align-items:center;gap:10px"><input type="radio" name="bzrDeptSortAll" ${window._bzrDeptFacets.sort === o.val ? 'checked' : ''} onchange="bzrDeptSetSort('${o.val}')"/> <span>${o.label}</span></span></label>`).join('')}
      </div>
      ${groups.map(gk => `
        <details ${(window._bzrDeptFacets[gk] || []).length || gk === 'gender' || gk === 'category' ? 'open' : ''} style="border-top:1px solid #e7e5e4;padding:10px 0">
          <summary style="font-size:13.5px;font-weight:800;cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between">
            <span>${titleMap[gk]}${(window._bzrDeptFacets[gk] || []).length ? ' (' + window._bzrDeptFacets[gk].length + ')' : ''}</span>
            <span style="color:#6e0d3a;font-size:12px">▾</span>
          </summary>
          <div style="margin-top:6px">${renderChecklist(gk)}</div>
        </details>
      `).join('')}
    `;
    return;
  }

  bodyEl.innerHTML = `
    <input id="bzrDeptDrawerSearchInp" class="bzr-dept-drawer-search" placeholder="Search ${_bzrEscapeHtml(titleMap[facetKey] || '')}…" value="${_bzrEscapeHtml(searchText || '')}" oninput="bzrDeptRenderDrawer(this.value)"/>
    ${renderChecklist(facetKey)}
  `;
}

function bzrDeptRenderCarousel() {
  const row = document.getElementById('bzrDeptCarouselRow');
  if (!row) return;
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts(_BZR_DEPT_CATALOG);
  row.innerHTML = _BZR_DEPT_CATALOG.slice(0, 14).map(p => {
    const swatches = Array.isArray(p.swatches) ? p.swatches : [];
    const activeSw = window._bzrDeptSwatches[p.id] || (swatches[0] ? swatches[0].name : '');
    const stars = '★★★★★'.slice(0, Math.round(p.rating || 5));
    return `
      <div class="bzr-dept-card" onclick="if(typeof viewProduct==='function')viewProduct('${_bzrEscapeHtml(p.id)}')" style="cursor:pointer">
        <div>
          <img src="${_bzrEscapeHtml(p.img)}" alt="${_bzrEscapeHtml(p.name)}" style="width:100%;height:175px;object-fit:cover;border-radius:8px;display:block;margin-bottom:8px"/>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px" onclick="event.stopPropagation()">
            ${swatches.slice(0, 4).map((sw, idx) => `<button type="button" class="bzr-dept-swatch ${sw.name === activeSw || (idx === 0 && !window._bzrDeptSwatches[p.id]) ? 'active' : ''}" style="background:${sw.hex}" title="${_bzrEscapeHtml(sw.name)}" onclick="bzrDeptSelectSwatch('${_bzrEscapeHtml(p.id)}','${_bzrEscapeHtml(sw.name)}',this)"></button>`).join('')}
            <span id="bzrDeptSwLbl-${_bzrEscapeHtml(p.id)}" style="font-size:10px;color:#6b655e;font-weight:600">${_bzrEscapeHtml(activeSw)}</span>
          </div>
          <div style="font-size:12.5px;font-weight:700;color:#1c1917;line-height:1.3;min-height:33px">${_bzrEscapeHtml(p.name)}</div>
        </div>
        <div style="margin-top:6px">
          <div style="font-size:15px;font-weight:900;color:#6e0d3a">${_bzrEscapeHtml(_bzrDeptPriceFmt(p.promoPrice || p.numeric_price))} <span style="font-size:11px;font-weight:700">with ${_bzrEscapeHtml(p.promoCode || 'CLIP10')}</span></div>
          <div style="font-size:11px;color:#57534e">${_bzrEscapeHtml(_bzrDeptPriceFmt(p.numeric_price))} Sale <span style="text-decoration:line-through;color:#9ca3af">${p.origPrice ? _bzrEscapeHtml(_bzrDeptPriceFmt(p.origPrice)) + ' Reg.' : ''}</span></div>
          <div style="font-size:11px;color:#d97706;margin-top:3px">${stars} <span style="color:#6b655e">${Number(p.rating || 4.8).toFixed(1)} (${Number(p.reviews || 120).toLocaleString()})</span></div>
          <button type="button" onclick="event.stopPropagation();bzrDeptAddToCart('${_bzrEscapeHtml(p.id)}')" style="margin-top:8px;width:100%;background:#ffffff;border:1.5px solid #1c1917;color:#1c1917;border-radius:999px;padding:6px 10px;font-size:11.5px;font-weight:800;cursor:pointer" onmouseover="this.style.background='#1c1917';this.style.color='#fff'" onmouseout="this.style.background='#ffffff';this.style.color='#1c1917'">${_bzrEscapeHtml(_bzrDeptTr('addToCart', 'Add to Cart'))}</button>
        </div>
      </div>
    `;
  }).join('');
}

function bzrDeptScrollShelf(rowId, dir) {
  const row = document.getElementById(rowId);
  if (row) row.scrollBy({ left: dir * 480, behavior: 'smooth' });
}

window._bzrDeptPage = 1;
const _BZR_DEPT_PAGE_SIZE = 20;

function bzrDeptSetPage(pageNum) {
  window._bzrDeptPage = Math.max(1, Number(pageNum) || 1);
  bzrDeptFilter(window._bzrDeptActiveGroup, false, true);
  document.getElementById('bzrDeptFilteredSection')?.scrollIntoView({ behavior: 'smooth' });
}

function bzrDeptRenderBottomCarousels(basePool) {
  const pool = Array.isArray(basePool) && basePool.length ? basePool : _bzrGetDeptPool('all');
  const renderCard = (p) => {
    const swatches = Array.isArray(p.swatches) ? p.swatches : [];
    const visibleSw = swatches.slice(0, 5);
    const extraSw = swatches.length - visibleSw.length;
    const activeSw = window._bzrDeptSwatches[p.id] || (visibleSw[0] ? visibleSw[0].name : '');
    const stars = '★★★★★'.slice(0, Math.round(p.rating || 5));
    const safeId = _bzrEscapeHtml(p.id);
    return `
      <div class="bzr-dept-card" onclick="if(typeof viewProduct==='function')viewProduct('${safeId}')" style="cursor:pointer">
        <div>
          <div style="position:relative">
            <img src="${_bzrEscapeHtml(p.img)}" alt="${_bzrEscapeHtml(p.name)}" style="width:100%;height:165px;object-fit:cover;border-radius:8px;display:block;margin-bottom:8px"/>
            ${p.bestSeller ? '<span class="bzr-dept-bestseller">Best Seller</span>' : (p.topRated || Number(p.rating) >= 4.8 ? '<span class="bzr-dept-toprated">Top Rated</span>' : '')}
          </div>
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:4px" onclick="event.stopPropagation()">
            ${visibleSw.map((sw, idx) => `<button type="button" class="bzr-dept-swatch ${sw.name === activeSw || (idx === 0 && !window._bzrDeptSwatches[p.id]) ? 'active' : ''}" style="background:${sw.hex}" title="${_bzrEscapeHtml(sw.name)}" onclick="bzrDeptSelectSwatch('${safeId}','${_bzrEscapeHtml(sw.name).replace(/'/g, "\\'")}',this)"></button>`).join('')}
            ${extraSw > 0 ? `<span style="font-size:10px;font-weight:700;color:#57534e">+${extraSw}</span>` : ''}
          </div>
          <div style="font-size:12.5px;font-weight:700;color:#1c1917;line-height:1.3;min-height:33px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${_bzrEscapeHtml(p.name)}</div>
        </div>
        <div style="margin-top:6px">
          <div style="font-size:14.5px;font-weight:900;color:#6e0d3a">${_bzrEscapeHtml(_bzrDeptPriceFmt(p.promoPrice || p.numeric_price))} <span style="font-size:10.5px;font-weight:700">with ${_bzrEscapeHtml(p.promoCode || 'CLIP10')}</span></div>
          <div style="font-size:11px;color:#b91c1c;font-weight:700">${_bzrEscapeHtml(_bzrDeptPriceFmt(p.numeric_price))} Sale <span style="text-decoration:line-through;color:#9ca3af;font-weight:500">${p.origPrice ? _bzrEscapeHtml(_bzrDeptPriceFmt(p.origPrice)) + ' Reg.' : ''}</span></div>
          <div style="font-size:11px;color:#d97706;margin-top:3px">${stars} <span style="color:#6b655e">${Number(p.rating || 4.8).toFixed(1)} (${Number(p.reviews || 120).toLocaleString()})</span></div>
          <button type="button" onclick="event.stopPropagation();bzrDeptAddToCart('${safeId}')" style="margin-top:8px;width:100%;background:#ffffff;border:1.5px solid #1c1917;color:#1c1917;border-radius:999px;padding:6px 10px;font-size:11.5px;font-weight:800;cursor:pointer" onmouseover="this.style.background='#1c1917';this.style.color='#fff'" onmouseout="this.style.background='#ffffff';this.style.color='#1c1917'">${_bzrEscapeHtml(_bzrDeptTr('addToCart', 'Add to Cart'))}</button>
        </div>
      </div>
    `;
  };
  const bestRow = document.getElementById('bzrDeptBestRow');
  if (bestRow) {
    const bestItems = [...pool].sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0) || (b.reviews || 0) - (a.reviews || 0)).slice(0, 10);
    bestRow.innerHTML = bestItems.map(renderCard).join('');
  }
  const featRow = document.getElementById('bzrDeptFeaturedRow');
  if (featRow) {
    const featItems = [...pool].sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0)).slice(0, 10);
    featRow.innerHTML = featItems.map(renderCard).join('');
  }
}

function bzrDeptFilter(groupKey, shouldScroll, keepPage) {
  const key = groupKey || 'all';
  window._bzrDeptActiveGroup = key;
  if (!keepPage) window._bzrDeptPage = 1;
  document.querySelectorAll('#bzrDeptFilterPills .bzr-vr-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-df') === key);
  });
  const titleMap = {
    all: 'All Categorized Department Picks',
    sweaters: 'Sweaters & Knitwear',
    outerwear: 'Coats & Jackets',
    menswear: 'Tailored Menswear & Dress Shirts',
    footwear: 'Boots & Everyday Footwear',
    activewear: 'Activewear & Running Shoes',
    kitchen: 'Kitchen Buffet & Entertaining',
    home_cozy: 'Bath Towels, Throws & Cozy Socks',
    beauty: 'Skincare & Serums',
    jewelry_watches: 'Boxed Jewelry & Heritage Watches',
    holiday_home: 'Holiday Tree, Decor & Family Pajamas',
    family: 'Family Holiday Gatherings & Matching Lounge',
    under15: 'Doorbuster Gifts $15 & Under',
    under25: 'Top Department Gifts $25 & Under'
  };
  const titleEl = document.getElementById('bzrDeptGridTitle');
  if (titleEl) titleEl.textContent = titleMap[key] || 'Categorized Department Picks';

  const basePool = _bzrGetDeptPool(key);
  const filtered = _bzrSortDeptItems(_bzrApplyDeptFacets(basePool, null));

  const countEl = document.getElementById('bzrDeptCountText');
  if (countEl) countEl.textContent = `(${filtered.length.toLocaleString()} item${filtered.length === 1 ? '' : 's'})`;

  const f = window._bzrDeptFacets;
  const pillMap = [
    ['bzrFacetBtnSort', f.sort && f.sort !== 'featured' ? `${_bzrDeptTr('sort', 'Sort')} (1)` : _bzrDeptTr('sort', 'Sort'), f.sort && f.sort !== 'featured'],
    ['bzrFacetBtnCategory', f.category.length ? `${_bzrDeptTr('category', 'Category')} (${f.category.length})` : _bzrDeptTr('category', 'Category'), f.category.length > 0],
    ['bzrFacetBtnOccasion', f.occasion.length ? `${_bzrDeptTr('occasion', 'Occasion')} (${f.occasion.length})` : _bzrDeptTr('occasion', 'Occasion'), f.occasion.length > 0],
    ['bzrFacetBtnGender', f.gender.length ? `${_bzrDeptTr('gender', 'Gender')} (${f.gender.length})` : _bzrDeptTr('gender', 'Gender'), f.gender.length > 0],
    ['bzrFacetBtnAge', f.ageRange.length ? `${_bzrDeptTr('ageRange', 'Age Range')} (${f.ageRange.length})` : _bzrDeptTr('ageRange', 'Age Range'), f.ageRange.length > 0],
    ['bzrFacetBtnSizeRange', f.sizeRange.length ? `${_bzrDeptTr('sizeRange', 'Size Range')} (${f.sizeRange.length})` : _bzrDeptTr('sizeRange', 'Size Range'), f.sizeRange.length > 0],
    ['bzrFacetBtnSize', f.size.length ? `${_bzrDeptTr('size', 'Size')} (${f.size.length})` : _bzrDeptTr('size', 'Size'), f.size.length > 0],
    ['bzrFacetBtnBrand', f.brand.length ? `${_bzrDeptTr('brand', 'Brand')} (${f.brand.length})` : _bzrDeptTr('brand', 'Brand'), f.brand.length > 0],
    ['bzrFacetBtnMaterial', f.material.length ? `${_bzrDeptTr('material', 'Material')} (${f.material.length})` : _bzrDeptTr('material', 'Material'), f.material.length > 0],
    ['bzrFacetBtnStyle', f.style.length ? `${_bzrDeptTr('warmthStyle', 'Warmth / Style')} (${f.style.length})` : _bzrDeptTr('warmthStyle', 'Warmth / Style'), f.style.length > 0],
    ['bzrFacetBtnPrice', f.price.length ? `${_bzrDeptTr('price', 'Price')} (${f.price.length})` : _bzrDeptTr('price', 'Price'), f.price.length > 0],
    ['bzrFacetBtnRegion', (f.region && f.region.length) ? `${_bzrDeptTr('worldRegion', '🌍 World Region')} (${f.region.length})` : _bzrDeptTr('worldRegion', '🌍 World Region'), Boolean(f.region && f.region.length)]
  ];
  let totalActiveCount = key !== 'all' ? 1 : 0;
  pillMap.forEach(([id, txt, isAct]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = txt;
    el.classList.toggle('has-active', Boolean(isAct));
  });
  Object.keys(f).forEach(k => {
    if (Array.isArray(f[k])) totalActiveCount += f[k].length;
    else if (k === 'sort' && f.sort !== 'featured') totalActiveCount += 1;
  });
  const totalBadge = document.getElementById('bzrFacetTotalBadge');
  const allBtn = document.getElementById('bzrFacetBtnAll');
  if (totalBadge) {
    totalBadge.textContent = totalActiveCount;
    totalBadge.style.display = totalActiveCount > 0 ? 'inline-flex' : 'none';
  }
  if (allBtn) allBtn.classList.toggle('has-active', totalActiveCount > 0);

  const fastBtn = document.getElementById('bzrDeptFastDeliveryBtn');
  const pickBtn = document.getElementById('bzrDeptPickupBtn');
  if (fastBtn) fastBtn.classList.toggle('active', f.delivery.includes('Fast Courier'));
  if (pickBtn) pickBtn.classList.toggle('active', f.delivery.includes('Free Pickup'));

  const chipsEl = document.getElementById('bzrDeptActiveChips');
  if (chipsEl) {
    const chips = [];
    if (key !== 'all') {
      chips.push(`<button type="button" class="bzr-dept-chip" onclick="bzrDeptFilter('all',false)">${_bzrEscapeHtml(titleMap[key] || key)} ✕</button>`);
    }
    ['region', 'category', 'occasion', 'gender', 'ageRange', 'sizeRange', 'size', 'brand', 'material', 'style', 'price', 'delivery'].forEach(fk => {
      (f[fk] || []).forEach(val => {
        const safeV = _bzrEscapeHtml(val).replace(/'/g, "\\'");
        chips.push(`<button type="button" class="bzr-dept-chip" onclick="bzrDeptToggleFacetVal('${fk}','${safeV}')">${_bzrEscapeHtml(val)} ✕</button>`);
      });
    });
    if (chips.length) {
      chipsEl.style.display = 'flex';
      chipsEl.innerHTML = chips.join('') + `<button type="button" onclick="bzrDeptClearAllFilters(false)" style="background:none;border:none;color:#6e0d3a;font-size:12px;font-weight:800;text-decoration:underline;cursor:pointer;padding:2px 6px">Clear all</button>`;
    } else {
      chipsEl.style.display = 'none';
      chipsEl.innerHTML = '';
    }
  }

  bzrDeptRenderVisualStrip();

  const totalPages = Math.max(1, Math.ceil(filtered.length / _BZR_DEPT_PAGE_SIZE));
  if (window._bzrDeptPage > totalPages) window._bzrDeptPage = totalPages;
  const startIdx = (window._bzrDeptPage - 1) * _BZR_DEPT_PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + _BZR_DEPT_PAGE_SIZE);

  const grid = document.getElementById('bzrDeptFilteredGrid');
  if (grid) {
    if (!pageItems.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:36px 16px;background:#fafaf9;border-radius:12px;border:1px dashed #d6d3d1">
        <div style="font-size:16px;font-weight:800;color:#1c1917">No items match the current filter combination</div>
        <div style="font-size:12.5px;color:#57534e;margin-top:4px">Try clearing one or more filter chips to see more Bazaar Department picks.</div>
        <button type="button" onclick="bzrDeptClearAllFilters(false)" style="margin-top:12px;background:#6e0d3a;color:#fff;border:none;border-radius:999px;padding:9px 18px;font-size:12.5px;font-weight:800;cursor:pointer">Clear All Filters</button>
      </div>`;
    } else {
      grid.innerHTML = pageItems.map((p, cardIdx) => {
        const swatches = Array.isArray(p.swatches) ? p.swatches : [];
        const visibleSw = swatches.slice(0, 5);
        const extraSw = swatches.length - visibleSw.length;
        const activeSw = window._bzrDeptSwatches[p.id] || (visibleSw[0] ? visibleSw[0].name : '');
        const stars = '★★★★★'.slice(0, Math.round(p.rating || 5));
        const safeId = _bzrEscapeHtml(p.id);
        const cardHtml = `
          <div class="bzr-dept-grid-card" onclick="if(typeof viewProduct==='function')viewProduct('${safeId}')">
            <div>
              <div class="bzr-dept-grid-img-wrap">
                <img class="bzr-dept-grid-img" src="${_bzrEscapeHtml(p.img)}" alt="${_bzrEscapeHtml(p.name)}"/>
                ${p.bestSeller ? '<span class="bzr-dept-bestseller">Best Seller</span>' : (p.topRated || Number(p.rating) >= 4.8 ? '<span class="bzr-dept-toprated">Top Rated</span>' : '')}
              </div>
              <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:6px;min-height:18px" onclick="event.stopPropagation()">
                ${visibleSw.map((sw, idx) => `<button type="button" class="bzr-dept-swatch ${sw.name === activeSw || (idx === 0 && !window._bzrDeptSwatches[p.id]) ? 'active' : ''}" style="background:${sw.hex}" title="${_bzrEscapeHtml(sw.name)}" onclick="bzrDeptSelectSwatch('${safeId}','${_bzrEscapeHtml(sw.name).replace(/'/g, "\\'")}',this)"></button>`).join('')}
                ${extraSw > 0 ? `<span style="font-size:10.5px;font-weight:700;color:#57534e">+${extraSw}</span>` : ''}
              </div>
              <div style="font-size:13px;font-weight:700;color:#1c1917;line-height:1.32;min-height:35px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${_bzrEscapeHtml(p.name)}</div>
            </div>
            <div style="margin-top:6px">
              <div style="font-size:15.5px;font-weight:900;color:#6e0d3a">${_bzrEscapeHtml(_bzrDeptPriceFmt(p.promoPrice || p.numeric_price))} <span style="font-size:11px;font-weight:700">with ${_bzrEscapeHtml(p.promoCode || 'CLIP10')}</span></div>
              <div style="font-size:11.5px;color:#b91c1c;font-weight:700;margin-top:1px">${_bzrEscapeHtml(_bzrDeptPriceFmt(p.numeric_price))} Sale <span style="color:#78716c;font-weight:500;text-decoration:line-through;margin-left:4px">${p.origPrice ? _bzrEscapeHtml(_bzrDeptPriceFmt(p.origPrice)) + ' Reg.' : ''}</span></div>
              <div style="font-size:11.5px;color:#d97706;margin-top:3px">${stars} <span style="color:#44403c;font-weight:700">${Number(p.rating || 4.8).toFixed(1)}</span> <span style="color:#78716c;text-decoration:underline">(${Number(p.reviews || 120).toLocaleString()})</span> <span style="color:#6e0d3a;font-weight:700;margin-left:4px">${_bzrEscapeHtml(p.originLabel || '🇺🇸 USA')}</span></div>
              <div style="display:inline-block;margin-top:5px;font-size:10.5px;font-weight:700;color:#44403c;background:#f5f5f4;border-radius:4px;padding:2px 7px">Free Bazaar Delivery · ${_bzrEscapeHtml(_bzrDeptTr('shippedWorldwide', 'Shipping Worldwide'))}</div>
              <button type="button" onclick="event.stopPropagation();bzrDeptAddToCart('${safeId}')" style="margin-top:9px;width:100%;background:#ffffff;border:1.5px solid #1c1917;color:#1c1917;border-radius:999px;padding:7px 10px;font-size:12px;font-weight:800;cursor:pointer;transition:background .15s,color .15s" onmouseover="this.style.background='#1c1917';this.style.color='#fff'" onmouseout="this.style.background='#ffffff';this.style.color='#1c1917'">${_bzrEscapeHtml(_bzrDeptTr('addToCart', 'Add to Cart'))}</button>
            </div>
          </div>
        `;
        if (pageItems.length > 8 && cardIdx === 7) {
          return cardHtml + `
            <div style="grid-column:1/-1;background:linear-gradient(90deg,#7f1d1d,#9f1239,#6e0d3a);color:#ffffff;border-radius:12px;padding:16px 24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;margin:8px 0">
              <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
                <img src="/brand/bazaar-logo.svg" alt="Bazaar" style="width:36px;height:36px;border-radius:8px;background:#fff;padding:3px"/>
                <div>
                  <div style="font-family:var(--serif);font-size:22px;font-weight:900;letter-spacing:.03em">${_bzrEscapeHtml(_bzrDeptTr('comfortJoyTitle', 'COMFORT & JOY'))}</div>
                  <div style="font-size:12.5px;opacity:.92">${_bzrEscapeHtml(_bzrDeptTr('comfortJoySub', 'Style for all your seasonal moments · Extra 20% off with BAZAAR20'))}</div>
                </div>
              </div>
              <button type="button" onclick="bzrDeptClipPromo('BAZAAR20');bzrOpenCouponsModal()" style="background:#ffffff;color:#6e0d3a;border:none;border-radius:999px;padding:9px 22px;font-size:12.5px;font-weight:900;cursor:pointer">${_bzrEscapeHtml(_bzrDeptTr('shopDeals', 'Shop Deals'))}</button>
            </div>
          `;
        }
        return cardHtml;
      }).join('');
    }
  }
  const pagEl = document.getElementById('bzrDeptPagination');
  if (pagEl) {
    if (totalPages <= 1) {
      pagEl.style.display = 'none';
      pagEl.innerHTML = '';
    } else {
      pagEl.style.display = 'flex';
      let opts = '';
      for (let i = 1; i <= totalPages; i++) {
        opts += `<option value="${i}" ${i === window._bzrDeptPage ? 'selected' : ''}>${i}</option>`;
      }
      pagEl.innerHTML = `
        <button type="button" ${window._bzrDeptPage <= 1 ? 'disabled' : ''} onclick="bzrDeptSetPage(${window._bzrDeptPage - 1})" style="width:32px;height:32px;border-radius:8px;border:1px solid #d6d3d1;background:#ffffff;cursor:${window._bzrDeptPage <= 1 ? 'default' : 'pointer'};opacity:${window._bzrDeptPage <= 1 ? '.45' : '1'};font-weight:800">‹</button>
        <select aria-label="Department page" onchange="bzrDeptSetPage(Number(this.value))" style="border:1px solid #d6d3d1;border-radius:8px;padding:5px 10px;font-size:13px;font-weight:700;background:#ffffff;color:#1c1917">${opts}</select>
        <span style="font-size:13px;font-weight:700;color:#57534e">of ${totalPages}</span>
        <button type="button" ${window._bzrDeptPage >= totalPages ? 'disabled' : ''} onclick="bzrDeptSetPage(${window._bzrDeptPage + 1})" style="width:32px;height:32px;border-radius:8px;border:1px solid #d6d3d1;background:#ffffff;cursor:${window._bzrDeptPage >= totalPages ? 'default' : 'pointer'};opacity:${window._bzrDeptPage >= totalPages ? '.45' : '1'};font-weight:800">›</button>
      `;
    }
  }
  bzrDeptRenderBottomCarousels(basePool);
  if (shouldScroll) {
    document.getElementById('bzrDeptFilteredSection')?.scrollIntoView({ behavior: 'smooth' });
  }
}

function bzrExitFullHub() {
  _bzrHideFullHubs();
  scrollToPageTop();
}

function _bzrShowOnlyFullHub(hubId) {
  _bzrHideFullHubs();
  const shell = document.querySelector('main.bb-shell');
  if (shell) shell.style.display = 'none';
  const target = document.getElementById(hubId);
  if (target) target.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 1. Holiday Showcase & Quick Filters
function bzrOpenHolidayDeals() {
  _bzrHideFullHubs();
  const el = document.querySelector('.cat[data-cat="holiday"]');
  if (typeof filterCat === 'function') filterCat(el, 'holiday');
}
function bzrHolidayQuickFilter(sub) {
  const pill = document.querySelector('.bzr-vr-pill[data-hsub="' + sub + '"]') || document.querySelector('.bzr-vr-pill[data-hsub="all"]');
  if (typeof bzrHolidayFilter === 'function') bzrHolidayFilter(pill, sub);
  const targetId = (sub && sub !== 'all') ? 'bzrHolidayExtras' : 'productsGrid';
  document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
}
async function bzrHydrateHolidayShowcase() {
  if (window._bzrHolHydrated) return;
  window._bzrHolHydrated = true;
  try {
    const [dbRes, techRes, u25St, pfUnder, u50Res] = await Promise.all([
      fetch('/api/adapters/seasonal-tech?cat=holiday&sub=doorbusters&sort=discount:desc&limit=12').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=holiday&sub=tech&limit=12').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=holiday&sub=under25&sort=price:asc&limit=10').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/printful?cat=home&sort=price:asc&limit=12').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=holiday&sub=under50&sort=price:asc&limit=12').then(r => r.json()).catch(() => ({}))
    ]);
    let doorbusters = dbRes.products || [];
    if (!doorbusters.length) {
      const fb = await fetch('/api/adapters/seasonal-tech?cat=deals&limit=12').then(r => r.json()).catch(() => ({}));
      doorbusters = fb.products || [];
    }
    _bzrRenderMiniShelf('bzrHolShelfDoorbusters', doorbusters, true);
    _bzrRenderMiniShelf('bzrHolShelfTech', techRes.products || [], false);
    const pfLow = (pfUnder.products || []).filter(p => Number(p.numeric_price || 0) > 0 && Number(p.numeric_price || 0) <= 26);
    _bzrRenderMiniShelf('bzrHolShelfUnder25', [...(u25St.products || []).slice(0, 7), ...pfLow.slice(0, 6)], false);
    _bzrRenderMiniShelf('bzrHolShelfUnder50', u50Res.products || [], false);
  } catch (_) {}
}

// 2. Beauty Showcase & Filters
function bzrOpenBeautyHub() {
  _bzrHideFullHubs();
  const el = document.querySelector('.cat[data-cat="beauty"]');
  if (typeof filterCat === 'function') filterCat(el, 'beauty');
}
function bzrBeautyFilter(el, sub) {
  const nextSub = sub || 'all';
  document.querySelectorAll('.bzr-vr-pill[data-bsub]').forEach(p => p.classList.remove('active'));
  if (el) el.classList.add('active');
  window._bzrBeautySub = nextSub;
  const bs = document.getElementById('bzrBeautyShowcase');
  if (bs) bs.style.display = nextSub === 'all' ? '' : 'none';
  currentPage = 0;
  loadProducts();
}
function bzrBeautyQuickFilter(sub) {
  const pill = document.querySelector('.bzr-vr-pill[data-bsub="' + sub + '"]');
  bzrBeautyFilter(pill, sub);
  document.getElementById('productsGrid')?.scrollIntoView({ behavior: 'smooth' });
}
async function bzrHydrateBeautyShowcase() {
  if (window._bzrBeautyHydrated) return;
  window._bzrBeautyHydrated = true;
  try {
    const [dealsRes, u25Res, skinRes, allRes] = await Promise.all([
      fetch('/api/adapters/seasonal-tech?cat=beauty&sub=deals&sort=discount:desc&limit=12').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=beauty&sub=under25&sort=price:asc&limit=12').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=beauty&sub=skincare&limit=12').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=beauty&limit=12').then(r => r.json()).catch(() => ({}))
    ]);
    const dealItems = (dealsRes.products && dealsRes.products.length) ? dealsRes.products : (allRes.products || []).slice(0, 10);
    _bzrRenderMiniShelf('bzrBeautyShelfDeals', dealItems, false);
    _bzrRenderMiniShelf('bzrBeautyShelfUnder25', u25Res.products || [], false);
    _bzrRenderMiniShelf('bzrBeautyShelfRecs', (skinRes.products && skinRes.products.length) ? skinRes.products : (allRes.products || []).slice(0, 12), false);
    _bzrRenderMiniShelf('bzrBeautyShelfBestsellers', (allRes.products || []).slice().reverse().slice(0, 12), true);
  } catch (_) {}
}

// 3. Bazaar Fashion Hub & 5-Slide Rotating Hero
const _BZR_FASHION_SLIDES = [
  { bg: 'linear-gradient(135deg,#064e3b,#047857)', kicker: 'BAZAAR FASHION EDIT', title: 'Up to 55% off winter clothing & outerwear', sub: 'Heated jackets, waterproof shells, sustainable fleece & knit essentials', emojis: '🧥 🧶 🥾', actionSub: 'deals' },
  { bg: 'linear-gradient(135deg,#9d174d,#701a75)', kicker: 'COLD-WEATHER ESSENTIALS', title: 'Find coats for all kinds of weather', sub: 'Insulated parkas, rain shells & thermal heated vests built to last', emojis: '🧥 ❄️ 🧤', actionSub: 'heated' },
  { bg: 'linear-gradient(135deg,#831843,#be185d)', kicker: 'SEASONAL LOOKBOOK', title: 'Shop the winter edit', sub: 'Statement textures, warm fleece layers & holiday party favorites', emojis: '✨ 🧣 👜', actionSub: 'winter' },
  { bg: 'linear-gradient(135deg,#9d174d,#db2777)', kicker: 'COZY COMFORT', title: 'Explore winter knits & sweaters', sub: 'Soft organic pullovers, wraps, socks & cold-weather accessories', emojis: '🧶 🧦 🧣', actionSub: 'cozy' },
  { bg: 'linear-gradient(135deg,#7e22ce,#a21caf)', kicker: 'WINTER SPORT', title: 'Hit the slopes in style', sub: 'Beanies, goggles-ready layers & alpine outerwear ready to ship', emojis: '🎿 🧤 🏔️', actionSub: 'winter' }
];
window._bzrFashionSlideIdx = 0;
function bzrOpenFashionHub() {
  _bzrHideFullHubs();
  const el = document.querySelector('.cat[data-cat="threads"]');
  if (typeof filterCat === 'function') filterCat(el, 'threads');
}
function bzrFashionFilter(el, sub) {
  const nextSub = sub || 'all';
  document.querySelectorAll('#bzrFashionExtras .bzr-vr-pill, .bzr-fashion-tile').forEach(x => x.classList.remove('active'));
  if (el) el.classList.add('active');
  window._bzrFashionSub = nextSub;
  const fs = document.getElementById('bzrFashionShowcase');
  if (fs) fs.style.display = nextSub === 'all' ? '' : 'none';
  currentPage = 0;
  loadProducts();
}
function bzrStepFashionSlide(dir) {
  window._bzrFashionSlideIdx = (window._bzrFashionSlideIdx + dir + _BZR_FASHION_SLIDES.length) % _BZR_FASHION_SLIDES.length;
  const s = _BZR_FASHION_SLIDES[window._bzrFashionSlideIdx];
  const card = document.getElementById('bzrFashionHeroCard');
  if (card) card.style.background = s.bg;
  if (document.getElementById('bzrFashionSlideKicker')) document.getElementById('bzrFashionSlideKicker').textContent = s.kicker;
  if (document.getElementById('bzrFashionSlideTitle')) document.getElementById('bzrFashionSlideTitle').textContent = s.title;
  if (document.getElementById('bzrFashionSlideSub')) document.getElementById('bzrFashionSlideSub').textContent = s.sub;
  if (document.getElementById('bzrFashionSlideEmojis')) document.getElementById('bzrFashionSlideEmojis').textContent = s.emojis;
}
function bzrFashionActionCurrent() {
  const s = _BZR_FASHION_SLIDES[window._bzrFashionSlideIdx || 0];
  bzrFashionFilter(document.querySelector('.bzr-vr-pill[data-fsub="' + s.actionSub + '"]'), s.actionSub);
}

// 4. Automotive / The Garage Hub
const _BZR_GARAGE_SLIDES = [
  { title: 'New arrivals in automotive', sub: 'Phone mounts, travel tumblers, car magnets, & winter essentials', emojis: '🚗 🛞 🔋' },
  { title: 'Cold-weather essentials', sub: 'Insulated travel gear, winter road kits & battery banks', emojis: '❄️ 🔌 🧰' },
  { title: 'Mounts & gear that fit your ride', sub: 'Vibration-damping dash & bike mounts + powersports bundles', emojis: '🏍️ 📱 🛠️' }
];
window._bzrGarageSlideIdx = 0;
function bzrOpenGarageHub() {
  _bzrHideFullHubs();
  const el = document.querySelector('.cat[data-cat="garage"]');
  if (typeof filterCat === 'function') filterCat(el, 'garage');
}
function bzrGarageFilter(mode) {
  if (mode === 'car_care' || mode === 'power_stations' || mode === 'cold_weather' || mode === 'deals') {
    window._bzrGarageSub = mode;
    currentSearch = '';
    currentSort = mode === 'deals' ? 'discount:desc' : 'id:asc';
  } else if (mode === 'moto' || mode === 'travel') {
    window._bzrGarageSub = 'all';
    currentSearch = mode === 'moto' ? 'mount' : 'car';
    currentSort = 'id:asc';
  } else if (mode === 'cold') {
    window._bzrGarageSub = 'cold_weather';
    currentSearch = '';
    currentSort = 'id:asc';
  } else if (mode === 'tools') {
    window._bzrGarageSub = 'power_stations';
    currentSearch = '';
    currentSort = 'id:asc';
  } else {
    window._bzrGarageSub = 'all';
    currentSearch = '';
    currentSort = 'id:asc';
  }
  const si = document.getElementById('searchInput');
  if (si) si.value = currentSearch;
  currentPage = 0;
  loadProducts();
  document.getElementById('productsGrid')?.scrollIntoView({ behavior: 'smooth' });
}
function bzrStepGarageSlide(dir) {
  window._bzrGarageSlideIdx = (window._bzrGarageSlideIdx + dir + _BZR_GARAGE_SLIDES.length) % _BZR_GARAGE_SLIDES.length;
  const s = _BZR_GARAGE_SLIDES[window._bzrGarageSlideIdx];
  if (document.getElementById('bzrGarageSlideTitle')) document.getElementById('bzrGarageSlideTitle').textContent = s.title;
  if (document.getElementById('bzrGarageSlideSub')) document.getElementById('bzrGarageSlideSub').textContent = s.sub;
  if (document.getElementById('bzrGarageSlideEmojis')) document.getElementById('bzrGarageSlideEmojis').textContent = s.emojis;
}
async function bzrHydrateGarageShowcase() {
  if (window._bzrGarageHydrated) return;
  window._bzrGarageHydrated = true;
  try {
    const [stDeals, stCare, stPower, pfG] = await Promise.all([
      fetch('/api/adapters/seasonal-tech?cat=garage&sort=discount:desc&limit=10').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=garage&sub=car_care&limit=8').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=garage&sub=power_stations&limit=8').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/printful?cat=garage&limit=8').then(r => r.json()).catch(() => ({}))
    ]);
    _bzrRenderMiniShelf('bzrGarageShelfDeals', [...(stDeals.products || []), ...(pfG.products || [])].slice(0, 14), true);
    const careMix = typeof _interleaveArrays === 'function'
      ? _interleaveArrays(stCare.products || [], stPower.products || [])
      : [...(stCare.products || []), ...(stPower.products || [])];
    _bzrRenderMiniShelf('bzrGarageShelfCare', careMix.slice(0, 14), false);
  } catch (_) {}
}
function bzrBookGarageService(serviceKey) {
  const specs = {
    tire: { id: 'svc_garage_tire', name: 'Bazaar Garage Partner Tire Installation Deposit', price: '$29.99', numeric_price: 29.99 },
    brake: { id: 'svc_garage_brake', name: 'Bazaar Garage Partner Brake Installation Deposit', price: '$39.99', numeric_price: 39.99 },
    battery: { id: 'svc_garage_battery', name: 'Bazaar Garage Battery Diagnostic & Install Deposit', price: '$24.99', numeric_price: 24.99 }
  };
  const svc = specs[serviceKey] || specs.tire;
  bzrStripeBuyNowItem({ ...svc, cat: 'garage', is_digital: true });
}

// 5. Bazaar Pocket Finds Hub (Ultra-Budget Real Profitable Picks)
function bzrOpenHaulHub() {
  _bzrShowOnlyFullHub('bzrHaulHub');
  bzrLoadHaulGrid('under25');
}
async function bzrLoadHaulGrid(mode) {
  const grid = document.getElementById('bzrHaulGrid');
  if (!grid) return;
  grid.innerHTML = '<div style="font-size:13px;color:#5b21b6;padding:18px">Loading lowest-priced real Pocket Finds…</div>';
  try {
    const [stRes, pfVault, pfBeauty] = await Promise.all([
      fetch('/api/adapters/seasonal-tech?sort=price:asc&limit=36').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/printful?cat=vault&sort=price:asc&limit=12').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/printful?cat=beauty&sort=price:asc&limit=12').then(r => r.json()).catch(() => ({}))
    ]);
    let pool = [...(stRes.products || []), ...(pfVault.products || []), ...(pfBeauty.products || [])]
      .filter(p => Number(p.numeric_price || 0) >= 3 && (p.img || p.image));
    if (mode === 'under15') pool = pool.filter(p => Number(p.numeric_price) <= 15);
    else if (mode === 'under25') pool = pool.filter(p => Number(p.numeric_price) <= 25);
    else if (mode === 'deals') pool = pool.filter(p => Boolean(p.old_price) || Number(p.discount_pct || 0) >= 15);
    const seen = new Set();
    const dedup = [];
    pool.sort((a, b) => Number(a.numeric_price) - Number(b.numeric_price)).forEach(p => {
      if (!seen.has(p.id)) { seen.add(p.id); dedup.push(p); }
    });
    _bzrRememberMiniProducts(dedup);
    if (!dedup.length) {
      grid.innerHTML = '<div style="padding:20px;color:#5b21b6">No Pocket Finds match that price cap right now — try Under $25!</div>';
      return;
    }
    grid.innerHTML = dedup.slice(0, 28).map((p, idx) => {
      const pid = _bzrEscapeHtml(String(p.id));
      const title = _bzrEscapeHtml(p.name || 'Pocket Find');
      const numP = Number(p.numeric_price || 0);
      const oldN = parseFloat(String(p.old_price || '0').replace(/[$,]/g, '')) || 0;
      const pct = (oldN > numP && numP > 0) ? Math.round(((oldN - numP) / oldN) * 100) : (Number(p.discount_pct || 0) || 0);
  const ribbon = idx % 3 === 0 ? '<div style="background:#f5d061;color:#1c1917;font-size:10px;font-weight:800;padding:3px 8px">Quick Drop ›</div>'
        : '<div style="background:#1c1917;color:#fff;font-size:10px;font-weight:800;padding:3px 8px">Top Rated ›</div>';
      return '<div style="background:#fff;border:1px solid rgba(28,25,23,.12);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;cursor:pointer" data-pid="' + pid + '" onclick="_bzrOpenMiniProduct(this.getAttribute(\'data-pid\'))">'
        + '<div style="padding:8px;background:#faf8f5"><img src="' + _bzrEscapeHtml(p.img || p.image) + '" alt="" style="width:100%;height:125px;object-fit:contain;border-radius:8px;background:#fff" loading="lazy"></div>'
        + ribbon
        + '<div style="padding:9px 10px;display:flex;flex-direction:column;flex:1">'
        + '<div style="font-size:11.5px;font-weight:700;color:#1c1917;height:32px;overflow:hidden">' + title + '</div>'
        + '<div style="font-size:10px;color:#3f6b54;font-weight:700;margin-top:4px">✔ Direct Ship In Stock</div>'
        + '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:8px;gap:4px">'
        + '<div>' + (pct >= 5 ? '<span style="color:#8c2332;font-weight:800;font-size:11px;margin-right:4px">-' + pct + '%</span>' : '') + '<strong style="font-size:15px;color:#1c1917">$' + numP.toFixed(2) + '</strong></div>'
        + '<div style="display:flex;gap:4px"><button data-pid="' + pid + '" onclick="event.stopPropagation();_bzrHaulQuickAdd(this.getAttribute(\'data-pid\'))" title="Add to Cart" style="background:#f3efe9;color:#1c1917;border:1px solid rgba(28,25,23,.18);width:26px;height:26px;border-radius:50%;font-size:15px;font-weight:900;cursor:pointer;line-height:1">+</button>'
        + '<button data-pid="' + pid + '" onclick="event.stopPropagation();_bzrQuickBuyMini(this.getAttribute(\'data-pid\'))" style="background:#1c1917;color:#f5d061;border:none;border-radius:999px;padding:4px 9px;font-size:10.5px;font-weight:800;cursor:pointer">Buy</button></div>'
        + '</div></div></div>';
    }).join('');
  } catch (_) {
    grid.innerHTML = '<div style="color:#8c2332;padding:20px">Could not load Pocket Finds right now.</div>';
  }
}
function _bzrHaulQuickAdd(id) {
  const prod = window._bzrMiniLookup.find(x => String(x.id) === String(id));
  if (!prod) return;
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts([prod]);
  if (typeof addToCart === 'function') addToCart(prod.id, prod.name);
}

// 5b. Bazaar Arcade & Gaming Hub
window._bzrGamingFilter = { plat: 'gaming', maxPrice: 0, tier: 'all' };
function bzrOpenGamingHub() {
  _bzrShowOnlyFullHub('bzrGamingHub');
  bzrLoadGamingHub();
}
function bzrFilterGaming(kind, val, btnEl) {
  if (btnEl) {
    btnEl.parentNode.querySelectorAll('.bzr-vr-pill').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
  if (kind === 'plat') {
    window._bzrGamingFilter.plat = val || 'gaming';
    window._bzrGamingFilter.maxPrice = 0;
  } else if (kind === 'price') {
    window._bzrGamingFilter.plat = 'gaming';
    window._bzrGamingFilter.maxPrice = Number(val || 0) || 0;
  } else if (kind === 'tier') {
    window._bzrGamingFilter.tier = val || 'all';
  }
  bzrLoadGamingHub();
}
async function bzrLoadGamingHub() {
  const box = document.getElementById('bzrGamingShelves');
  if (!box) return;
  box.innerHTML = '<div style="font-size:13px;color:#6b655e;padding:16px">Loading Bazaar Arcade hardware, headsets &amp; RGB setup gear…</div>';
  const gf = window._bzrGamingFilter || { plat: 'gaming', maxPrice: 0, tier: 'all' };
  const mainSub = gf.plat || 'gaming';
  try {
    const [resMain, resKb, resAud, resLed, resPf] = await Promise.all([
      fetch('/api/adapters/seasonal-tech?cat=tech&sub=' + encodeURIComponent(mainSub) + '&limit=18').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=tech&sub=pc_gaming&limit=14').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=tech&sub=console&limit=14').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/seasonal-tech?cat=tech&sub=audio&limit=14').then(r => r.json()).catch(() => ({})),
      fetch('/api/adapters/printful?cat=tech&limit=12').then(r => r.json()).catch(() => ({}))
    ]);
    const capFilter = list => {
      let base = (list || []).filter(p => (p.img || p.image));
      if (gf.maxPrice > 0) base = base.filter(p => Number(p.numeric_price || 0) > 0 && Number(p.numeric_price) <= gf.maxPrice);
      if (gf.tier === 'esports') {
        const pro = base.filter(p => /pro|esports|mechanical|wireless|lightspeed|dpi|1000|8k|quadcast|cloud|optical/i.test(`${p.name} ${p.subcat || ''}`) || Number(p.numeric_price || 0) >= 45);
        if (pro.length) base = pro;
      } else if (gf.tier === 'casual') {
        const cas = base.filter(p => /thumbstick|grip|controller|rgb|lamp|led|mat|party|console/i.test(`${p.name} ${p.subcat || ''}`) || Number(p.numeric_price || 0) <= 55);
        if (cas.length) base = cas;
      }
      return base;
    };
    const s1 = capFilter(resMain.products);
    const s2 = capFilter([...(resKb.products || []), ...(resLed.products || [])]).slice(0, 14);
    const s3 = capFilter([...(resAud.products || []), ...(resPf.products || [])]).slice(0, 14);
    box.innerHTML = '<div class="bzr-shelf-wrap"><div class="bzr-shelf-head"><div style="font-family:var(--serif);font-size:17px;font-weight:700">🎮 Featured Gaming Hardware, Controllers &amp; Headsets</div></div><div id="bzrGmShelf1" class="bzr-shelf-row"></div></div>'
      + '<div class="bzr-shelf-wrap"><div class="bzr-shelf-head"><div style="font-family:var(--serif);font-size:17px;font-weight:700">💡 Pro Esports Rigs, Mice &amp; Audio Gear</div></div><div id="bzrGmShelf2" class="bzr-shelf-row"></div></div>'
      + '<div class="bzr-shelf-wrap"><div class="bzr-shelf-head"><div style="font-family:var(--serif);font-size:17px;font-weight:700">🕹️ Console Controls, Thumbsticks &amp; Desk Mats</div></div><div id="bzrGmShelf3" class="bzr-shelf-row"></div></div>';
    _bzrRenderMiniShelf('bzrGmShelf1', s1, false);
    _bzrRenderMiniShelf('bzrGmShelf2', s2, false);
    _bzrRenderMiniShelf('bzrGmShelf3', s3, true);
  } catch (_) {
    box.innerHTML = '<div style="color:#8c2332;padding:16px">Could not load gaming gear right now.</div>';
  }
}

// 6. Ranked Best Sellers & New Releases Hub
const _BZR_NR_DEPTS = [
  { id: 'bzrNrTech', cat: 'tech', title: 'Tech & Office Products' },
  { id: 'bzrNrHome', cat: 'home', title: 'Kitchen, Dining & Home' },
  { id: 'bzrNrThreads', cat: 'threads', title: 'Clothing, Shoes & Outerwear' },
  { id: 'bzrNrHoliday', cat: 'holiday', title: 'Holiday, Patio & Outdoor' },
  { id: 'bzrNrBeauty', cat: 'beauty', title: 'Beauty & Personal Care' },
  { id: 'bzrNrVault', cat: 'vault', title: 'Collectibles & The Vault' }
];
function bzrOpenBestSellersHub() {
  window._bzrRankedMode = 'best';
  _bzrShowOnlyFullHub('bzrNewReleasesHub');
  bzrSwitchRankedMode('best');
}
function bzrOpenNewReleasesHub() {
  window._bzrRankedMode = 'new';
  _bzrShowOnlyFullHub('bzrNewReleasesHub');
  bzrSwitchRankedMode('new');
}
function bzrSwitchRankedMode(mode) {
  window._bzrRankedMode = mode === 'new' ? 'new' : 'best';
  const isNew = window._bzrRankedMode === 'new';
  const t = document.getElementById('bzrNrHubTitle');
  const s = document.getElementById('bzrNrHubSub');
  const bBest = document.getElementById('bzrNrModeBestBtn');
  const bNew = document.getElementById('bzrNrModeNewBtn');
  if (t) t.textContent = isNew ? 'Bazaar New Releases' : 'Bazaar Best Sellers';
  if (s) s.textContent = isNew ? 'Fresh live arrivals & trending picks by department — Pageable #1–#6 rankings' : 'Most popular & highest-rated products by department — Updated continuously';
  if (bBest) { bBest.style.background = !isNew ? '#1c1917' : '#f3efe9'; bBest.style.color = !isNew ? '#fff' : '#1c1917'; }
  if (bNew) { bNew.style.background = isNew ? '#1c1917' : '#f3efe9'; bNew.style.color = isNew ? '#fff' : '#1c1917'; }
  bzrLoadRankedHub();
}
function bzrScrollNrSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
async function bzrLoadRankedHub() {
  const box = document.getElementById('bzrNewReleasesShelves');
  if (!box) return;
  box.innerHTML = '<div style="font-size:13px;color:#6b655e;padding:20px;background:#fff;border-radius:14px">Loading live #1–#6 department shelves…</div>';
  const sortP = window._bzrRankedMode === 'new' ? 'id:desc' : 'id:asc';
  const results = await Promise.all(_BZR_NR_DEPTS.map(async (d) => {
    const p = window._bzrNrPages[d.cat] || 1;
    const res = await fetch('/api/adapters/seasonal-tech?cat=' + encodeURIComponent(d.cat) + '&page=' + p + '&limit=6&sort=' + sortP).then(r => r.json()).catch(() => ({ products: [] }));
    return { dept: d, page: p, totalPages: Math.max(1, Math.min(4, Number(res.total_pages || 4))), products: res.products || [] };
  }));
  const allProds = results.flatMap(r => r.products);
  _bzrRememberMiniProducts(allProds);
  const labelPrefix = window._bzrRankedMode === 'new' ? 'New Releases in ' : 'Best Sellers in ';
  box.innerHTML = results.map((r, rIdx) => {
    const startRank = ((r.page - 1) * 6) + 1;
    const cards = r.products.map((p, idx) => {
      const rank = startRank + idx;
      const stats = typeof _bzrCardStats === 'function' ? _bzrCardStats(p.id || p.name) : { score: '4.8', reviews: 420 + idx * 93 };
      const pid = _bzrEscapeHtml(String(p.id || ''));
      return '<div style="position:relative;border:1px solid rgba(28,25,23,.10);border-radius:12px;padding:10px;background:#fff;cursor:pointer;display:flex;flex-direction:column" data-pid="' + pid + '" onclick="_bzrOpenMiniProduct(this.getAttribute(\'data-pid\'))">'
        + '<span class="bzr-nr-rank-tag">#' + rank + '</span>'
        + '<img src="' + _bzrEscapeHtml(p.img || p.image || '') + '" alt="" style="width:100%;height:130px;object-fit:contain;margin-top:14px;margin-bottom:8px" loading="lazy">'
        + '<div style="font-size:12px;font-weight:600;color:#0369a1;line-height:1.3;height:32px;overflow:hidden">' + _bzrEscapeHtml(p.name || 'Item') + '</div>'
        + '<div style="font-size:11px;color:#d97706;margin-top:4px">★★★★★ <span style="color:#6b655e">' + Number(stats.reviews).toLocaleString() + '</span></div>'
        + '<div style="font-size:14px;font-weight:800;color:#b9382c;margin-top:4px">' + _bzrEscapeHtml(p.price || '$0.00') + '</div>'
        + '<div style="display:flex;gap:5px;margin-top:auto;padding-top:8px">'
        + '<button data-pid="' + pid + '" onclick="event.stopPropagation();_bzrHaulQuickAdd(this.getAttribute(\'data-pid\'))" style="flex:1;background:#faf8f5;border:1px solid rgba(28,25,23,.18);color:#1c1917;border-radius:6px;padding:5px 4px;font-size:10.5px;font-weight:700;cursor:pointer">+ Cart</button>'
        + '<button data-pid="' + pid + '" onclick="event.stopPropagation();_bzrQuickBuyMini(this.getAttribute(\'data-pid\'))" style="flex:1;background:#1c1917;color:#fff;border:none;border-radius:6px;padding:5px 4px;font-size:10.5px;font-weight:700;cursor:pointer">Buy</button>'
        + '</div></div>';
    }).join('');
    return '<div id="' + r.dept.id + '" style="background:#fff;border:1px solid rgba(28,25,23,.09);border-radius:14px;padding:16px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">'
      + '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="font-family:var(--serif);font-size:18px;font-weight:700;color:#1c1917">' + labelPrefix + _bzrEscapeHtml(r.dept.title) + '</span>'
      + '<button onclick="filterCat(document.querySelector(\'.cat[data-cat=\\\'' + r.dept.cat + '\\\']\'),\'' + r.dept.cat + '\')" style="background:none;border:none;color:#0369a1;font-size:12px;font-weight:700;cursor:pointer">See More</button></div>'
      + '<div style="display:flex;align-items:center;gap:8px;font-size:12px;color:#57534e"><span>Page ' + r.page + ' of ' + r.totalPages + '</span>'
      + '<button onclick="bzrPageNrDept(\'' + r.dept.cat + '\',-1)" style="background:#faf8f5;border:1px solid rgba(28,25,23,.16);border-radius:6px;width:28px;height:28px;cursor:pointer">‹</button>'
      + '<button onclick="bzrPageNrDept(\'' + r.dept.cat + '\',1)" style="background:#faf8f5;border:1px solid rgba(28,25,23,.16);border-radius:6px;width:28px;height:28px;cursor:pointer">›</button>'
      + '</div></div>'
      + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">' + (cards || '<div style="font-size:12px;color:#6b655e">No items on this page.</div>') + '</div></div>';
  }).join('');
}
function bzrPageNrDept(cat, dir) {
  const cur = window._bzrNrPages[cat] || 1;
  window._bzrNrPages[cat] = Math.max(1, Math.min(4, cur + dir));
  bzrLoadRankedHub();
}

// 7. Shared CORS iTunes API + JSONP Fallback + Audio Player (Music, Spoken & Books)
async function _bzrItunesJsonp(params) {
  const qs = Object.entries(params || {}).map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v)).join('&');
  try {
    const res = await fetch('https://itunes.apple.com/search?' + qs, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6500) });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.results)) return data.results;
    }
  } catch (_) {}
  return new Promise((resolve) => {
    const cbName = '_bzrItunesCb_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const script = document.createElement('script');
    let settled = false;
    const cleanup = () => {
      try { delete window[cbName]; } catch (_) { window[cbName] = undefined; }
      if (script.parentNode) script.parentNode.removeChild(script);
    };
    const timer = setTimeout(() => {
      if (!settled) { settled = true; cleanup(); resolve([]); }
    }, 5000);
    window[cbName] = (data) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve(Array.isArray(data?.results) ? data.results : []);
      }
    };
    script.onerror = () => {
      if (!settled) { settled = true; clearTimeout(timer); cleanup(); resolve([]); }
    };
    script.src = 'https://itunes.apple.com/search?' + qs + '&callback=' + encodeURIComponent(cbName);
    document.head.appendChild(script);
  });
}

function bzrPlayAudioIdx(idx) {
  const item = window._bzrAudioLookup[idx];
  if (!item) return;
  const bar = document.getElementById('bzrAudioPlayerBar');
  const audio = document.getElementById('bzrAudioEl');
  if (document.getElementById('bzrApCover')) document.getElementById('bzrApCover').src = item.art || '';
  if (document.getElementById('bzrApTitle')) document.getElementById('bzrApTitle').textContent = item.title || 'Now Playing';
  if (document.getElementById('bzrApSub')) document.getElementById('bzrApSub').textContent = (item.sub || '') + (item.previewUrl ? ' · 30s Preview' : ' · Loading audio...');
  if (bar) bar.style.display = 'flex';
  if (audio && item.previewUrl) {
    audio.src = item.previewUrl;
    audio.play().catch(() => {});
  } else {
    showBzrToast('Audio sample preview unavailable for this item — try another track!', '#0e7490');
  }
}
function bzrStopAudioPlayer() {
  const bar = document.getElementById('bzrAudioPlayerBar');
  const audio = document.getElementById('bzrAudioEl');
  if (audio) { audio.pause(); audio.src = ''; }
  if (bar) bar.style.display = 'none';
}

// 8. Bazaar Music Hub (6-Shelf Obsidian Player matching user screenshots)
const _BZR_MUSIC_ARTISTS = ['Taylor Swift', 'Morgan Wallen', 'Ariana Grande', 'Mariah Carey', 'Olivia Rodrigo', 'Drake', 'Kelly Clarkson', 'Ella Langley', 'Burna Boy', 'Michael Bublé'];
const _BZR_NEW_PLAYLISTS = [
  { title: 'All Hits', sub: 'Ella Langley, Justice & more', q: 'Top Pop Hits 2026', bg: 'linear-gradient(135deg,#84cc16,#22c55e)' },
  { title: 'Afro Rotation', sub: 'BNXN, Burna Boy, Tems & more', q: 'Burna Boy Afrobeats', bg: 'linear-gradient(135deg,#6d28d9,#ec4899)' },
  { title: 'Country Heat', sub: 'Megan Moroney, Morgan Wallen', q: 'Morgan Wallen Country', bg: 'linear-gradient(135deg,#b45309,#f59e0b)' },
  { title: 'Alternative Hits', sub: 'Tame Impala, Justice & more', q: 'Tame Impala Alternative', bg: 'linear-gradient(135deg,#0284c7,#3b82f6)' },
  { title: 'Pop Culture', sub: 'Taylor Swift, Ariana Grande', q: 'Ariana Grande Pop', bg: 'linear-gradient(135deg,#db2777,#be123c)' },
  { title: 'Acoustic Chill', sub: 'Soft Indie & Cozy Acoustic', q: 'Acoustic Chill Indie', bg: 'linear-gradient(135deg,#0f766e,#14b8a6)' },
  { title: 'Rock Arena', sub: 'Classic & Modern Rock', q: 'Rock Arena Hits', bg: 'linear-gradient(135deg,#334155,#0f172a)' }
];
const _BZR_HOT_SONGS = [
  { title: 'Last Christmas', artist: 'Wham!' },
  { title: 'Sleigh Ride', artist: 'The Ronettes' },
  { title: 'The Christmas Song', artist: 'Nat King Cole' },
  { title: 'Santa Tell Me', artist: 'Ariana Grande' },
  { title: 'Feliz Navidad', artist: 'José Feliciano' },
  { title: 'Jingle Bell Rock', artist: 'Bobby Helms' },
  { title: 'All I Want for Christmas Is You', artist: 'Mariah Carey' },
  { title: 'Rockin\' Around the Christmas Tree', artist: 'Brenda Lee' },
  { title: 'Underneath the Tree', artist: 'Kelly Clarkson' }
];
const _BZR_HOT_PODCASTS = [
  'MrBallen Podcast', 'NPR News Now', 'Morbid', 'Dateline NBC',
  'SmartLess', 'Wait Wait Don\'t Tell Me', 'Crime Junkie', '48 Hours'
];
const _BZR_HOT_PLAYLISTS = [
  { title: 'Greatest Christmas Songs', sub: 'Mariah Carey, Wham!, Bing Crosby', q: 'Christmas Classics' },
  { title: 'Christmas Classics', sub: 'Dean Martin, Bobby Helms', q: 'Nat King Cole Christmas' },
  { title: 'Country Heat Holiday', sub: 'Morgan Wallen, Ella Langley', q: 'Country Christmas' },
  { title: 'Merry Mix', sub: 'Mariah Carey, Brenda Lee', q: 'Merry Christmas Hits' },
  { title: 'Holiday Pop', sub: 'Olivia Rodrigo, Ariana Grande', q: 'Ariana Grande Santa Tell Me' },
  { title: 'Mellow \'70s Gold', sub: 'Bee Gees & Classics', q: '70s Gold Classics' },
  { title: 'Christmas Piano', sub: 'Peaceful Holiday Instrumentals', q: 'Christmas Piano Instrumental' }
];
const _BZR_HOT_ALBUMS = [
  { title: 'The Christmas Song', artist: 'Nat King Cole' },
  { title: 'A Christmas Gift For You', artist: 'The Ronettes' },
  { title: 'The Andy Williams Christmas Album', artist: 'Andy Williams' },
  { title: 'Christmas', artist: 'Michael Bublé' },
  { title: 'Rudolph The Red-Nosed Reindeer', artist: 'Gene Autry' },
  { title: 'Dandelion', artist: 'Ella Langley' },
  { title: 'A Charlie Brown Christmas', artist: 'Vince Guaraldi Trio' },
  { title: 'Merry Christmas', artist: 'Mariah Carey' }
];

function bzrOpenMusicHub() {
  _bzrShowOnlyFullHub('bzrMusicHub');
  bzrLoadMusicHub();
}
function bzrMusicQuickFilter(term) {
  const inp = document.getElementById('bzrMusicSearchInput');
  if (inp) inp.value = term;
  bzrSearchMusic();
}
async function bzrSearchMusic() {
  const q = (document.getElementById('bzrMusicSearchInput')?.value || '').trim();
  const resBox = document.getElementById('bzrMusicSearchResults');
  if (!resBox) return;
  if (!q) { resBox.style.display = 'none'; return; }
  resBox.style.display = 'block';
  resBox.innerHTML = '<div style="font-size:12.5px;color:#a1a1aa">Searching tracks, artists &amp; podcasts for &quot;' + _bzrEscapeHtml(q) + '&quot;…</div>';
  const [songs, pods] = await Promise.all([
    _bzrItunesJsonp({ term: q, media: 'music', entity: 'song', limit: 10 }),
    _bzrItunesJsonp({ term: q, media: 'podcast', limit: 6 })
  ]);
  const combined = [...songs.map(s => ({
    title: s.trackName || s.collectionName,
    sub: s.artistName || '',
    art: (s.artworkUrl100 || '').replace('100x100', '300x300'),
    previewUrl: s.previewUrl || '',
    price: Number(s.trackPrice || s.collectionPrice || 1.29) || 1.29
  })), ...pods.map(p => ({
    title: p.collectionName || p.trackName,
    sub: 'Podcast · ' + (p.artistName || ''),
    art: (p.artworkUrl100 || p.artworkUrl600 || '').replace('100x100', '300x300'),
    previewUrl: '',
    price: 0
  }))];
  if (!combined.length) {
    resBox.innerHTML = '<div style="font-size:12.5px;color:#fca5a5">No audio matches found for &quot;' + _bzrEscapeHtml(q) + '&quot;.</div>';
    return;
  }
  const baseIdx = window._bzrAudioLookup.length;
  combined.forEach(c => window._bzrAudioLookup.push(c));
  resBox.innerHTML = '<div style="font-size:15px;font-weight:800;margin-bottom:10px">Search Results (' + combined.length + ')</div><div class="bzr-music-row">'
    + combined.map((c, i) => '<div class="bzr-music-card" onclick="bzrPlayAudioIdx(' + (baseIdx + i) + ')"><img src="' + _bzrEscapeHtml(c.art) + '" alt=""><div style="font-size:12px;font-weight:700;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(c.title) + '</div><div style="font-size:11px;color:#a1a1aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(c.sub) + '</div><div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;gap:6px">' + (c.previewUrl ? '<span style="font-size:10.5px;color:#22d3ee;font-weight:700">▶ 30s</span>' : '<span></span>') + (c.price > 0 ? '<button onclick="event.stopPropagation();bzrBuyMusicItem(' + (baseIdx + i) + ')" style="background:#22d3ee;color:#0b0d10;border:none;border-radius:999px;padding:2px 8px;font-size:10px;font-weight:800;cursor:pointer">💳 $' + Number(c.price).toFixed(2) + '</button>' : '') + '</div></div>').join('')
    + '</div>';
}
function bzrBuyMusicItem(idx) {
  const item = window._bzrAudioLookup[idx];
  if (!item) return;
  const p = Number(item.price || 1.29) || 1.29;
  bzrStripeBuyNowItem({
    id: 'track_' + idx,
    name: item.title + (item.sub ? ' — ' + item.sub : '') + ' (Digital Track)',
    price: '$' + p.toFixed(2),
    numeric_price: p,
    img: item.art || '',
    cat: 'music',
    is_digital: true
  });
}
async function bzrLoadMusicHub() {
  const box = document.getElementById('bzrMusicShelves');
  if (!box || window._bzrMusicLoaded) return;
  window._bzrMusicLoaded = true;
  box.innerHTML = '<div style="color:#a1a1aa;font-size:13px">Loading Hot Artists, Playlists, Holiday Hits &amp; Podcasts…</div>';

  // Fetch previews & artwork concurrently via iTunes JSONP
  const [songHits, podHits, albumHits] = await Promise.all([
    Promise.all(_BZR_HOT_SONGS.map(s => _bzrItunesJsonp({ term: s.title + ' ' + s.artist, media: 'music', entity: 'song', limit: 1 }).then(r => r[0] || null))),
    Promise.all(_BZR_HOT_PODCASTS.map(name => _bzrItunesJsonp({ term: name, media: 'podcast', limit: 1 }).then(r => r[0] || null))),
    Promise.all(_BZR_HOT_ALBUMS.map(a => _bzrItunesJsonp({ term: a.title + ' ' + a.artist, media: 'music', entity: 'album', limit: 1 }).then(r => r[0] || null)))
  ]);
  const artistArts = await Promise.all(_BZR_MUSIC_ARTISTS.map(ar => _bzrItunesJsonp({ term: ar, media: 'music', entity: 'song', limit: 1 }).then(r => r[0] || null)));

  const shelfHead = (title, rowId) => '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><div style="font-size:18px;font-weight:800;color:#fff">' + _bzrEscapeHtml(title) + '</div><div style="display:flex;gap:6px"><button onclick="document.getElementById(\'' + rowId + '\').scrollBy({left:-320,behavior:\'smooth\'})" style="background:#181b24;color:#fff;border:1px solid rgba(255,255,255,.15);width:28px;height:28px;border-radius:50%;cursor:pointer">‹</button><button onclick="document.getElementById(\'' + rowId + '\').scrollBy({left:320,behavior:\'smooth\'})" style="background:#181b24;color:#fff;border:1px solid rgba(255,255,255,.15);width:28px;height:28px;border-radius:50%;cursor:pointer">›</button></div></div>';

  const artistsHtml = shelfHead('Hot Artists', 'bzrMRowArtists') + '<div id="bzrMRowArtists" class="bzr-music-row">'
    + _BZR_MUSIC_ARTISTS.map((name, i) => {
        const hit = artistArts[i];
        const art = hit ? (hit.artworkUrl100 || '').replace('100x100', '300x300') : '';
        const idx = window._bzrAudioLookup.push({ title: (hit && hit.trackName) || name, sub: name, art, previewUrl: (hit && hit.previewUrl) || '' }) - 1;
        return '<div class="bzr-artist-card" onclick="bzrPlayAudioIdx(' + idx + ')">'
          + (art ? '<img src="' + _bzrEscapeHtml(art) + '" alt="">' : '<div style="width:110px;height:110px;border-radius:50%;background:linear-gradient(135deg,#6d28d9,#0891b2);display:flex;align-items:center;justify-content:center;font-size:32px;margin:0 auto 8px">🎤</div>')
          + '<div style="font-size:12px;font-weight:700;color:#f4f4f5">' + _bzrEscapeHtml(name) + '</div></div>';
      }).join('') + '</div>';

  const newPlaylistsHtml = shelfHead('New Release Playlists', 'bzrMRowNewPl') + '<div id="bzrMRowNewPl" class="bzr-music-row">'
    + _BZR_NEW_PLAYLISTS.map(pl => '<div class="bzr-music-card" data-q="' + _bzrEscapeHtml(pl.q) + '" onclick="bzrMusicQuickFilter(this.getAttribute(\'data-q\'))"><div style="height:132px;border-radius:8px;background:' + pl.bg + ';display:flex;align-items:flex-end;padding:10px;font-weight:900;font-size:16px;color:#fff">' + _bzrEscapeHtml(pl.title) + '</div><div style="font-size:12px;font-weight:700;margin-top:8px">' + _bzrEscapeHtml(pl.title) + '</div><div style="font-size:11px;color:#a1a1aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(pl.sub) + '</div></div>').join('') + '</div>';

  const hotSongsHtml = shelfHead('Hot Songs', 'bzrMRowSongs') + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">'
    + _BZR_HOT_SONGS.map((s, i) => {
        const hit = songHits[i];
        const art = hit ? (hit.artworkUrl100 || '').replace('100x100', '200x200') : '';
        const trkPrice = Number((hit && (hit.trackPrice || hit.collectionPrice)) || 1.29) || 1.29;
        const idx = window._bzrAudioLookup.push({ title: s.title, sub: s.artist, art, previewUrl: (hit && hit.previewUrl) || '', price: trkPrice }) - 1;
        return '<div onclick="bzrPlayAudioIdx(' + idx + ')" style="display:flex;align-items:center;gap:10px;background:#151821;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:8px 10px;cursor:pointer">'
          + (art ? '<img src="' + _bzrEscapeHtml(art) + '" alt="" style="width:44px;height:44px;border-radius:6px;object-fit:cover">' : '<div style="width:44px;height:44px;border-radius:6px;background:#262626;display:flex;align-items:center;justify-content:center">🎵</div>')
          + '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(s.title) + '</div><div style="font-size:11px;color:#a1a1aa">' + _bzrEscapeHtml(s.artist) + '</div></div>'
          + '<button onclick="event.stopPropagation();bzrBuyMusicItem(' + idx + ')" style="background:#22d3ee;color:#0b0d10;border:none;border-radius:999px;padding:3px 9px;font-size:10.5px;font-weight:800;cursor:pointer">💳 $' + trkPrice.toFixed(2) + '</button>'
          + '<span style="color:#22d3ee;font-size:13px;font-weight:800">▶</span></div>';
      }).join('') + '</div>';

  const podHtml = shelfHead('Most Popular Podcasts', 'bzrMRowPods') + '<div id="bzrMRowPods" class="bzr-music-row">'
    + _BZR_HOT_PODCASTS.map((name, i) => {
        const hit = podHits[i];
        const art = hit ? (hit.artworkUrl100 || hit.artworkUrl600 || '').replace('100x100', '300x300') : '';
        return '<div class="bzr-music-card" onclick="window.open(\'https://noctis.social/podcasts\',\'_blank\')">'
          + (art ? '<img src="' + _bzrEscapeHtml(art) + '" alt="">' : '<div style="height:132px;border-radius:8px;background:#1e293b;display:flex;align-items:center;justify-content:center;font-size:34px">🎙️</div>')
          + '<div style="font-size:12px;font-weight:700;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml((hit && hit.collectionName) || name) + '</div>'
          + '<div style="font-size:11px;color:#a1a1aa">Podcast · Studio ↗</div></div>';
      }).join('') + '</div>';

  const hotPlHtml = shelfHead('Hot Playlists', 'bzrMRowHotPl') + '<div id="bzrMRowHotPl" class="bzr-music-row">'
    + _BZR_HOT_PLAYLISTS.map((pl, i) => '<div class="bzr-music-card" data-q="' + _bzrEscapeHtml(pl.q) + '" onclick="bzrMusicQuickFilter(this.getAttribute(\'data-q\'))"><div style="height:132px;border-radius:8px;background:linear-gradient(135deg,#991b1b,#be123c);display:flex;align-items:flex-end;padding:10px;font-weight:900;font-size:15px;color:#fff">' + _bzrEscapeHtml(pl.title) + '</div><div style="font-size:12px;font-weight:700;margin-top:8px">' + _bzrEscapeHtml(pl.title) + '</div><div style="font-size:11px;color:#a1a1aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(pl.sub) + '</div></div>').join('') + '</div>';

  const albHtml = shelfHead('Hot Albums', 'bzrMRowAlbums') + '<div id="bzrMRowAlbums" class="bzr-music-row">'
    + _BZR_HOT_ALBUMS.map((a, i) => {
        const hit = albumHits[i];
        const art = hit ? (hit.artworkUrl100 || '').replace('100x100', '300x300') : '';
        return '<div class="bzr-music-card" data-q="' + _bzrEscapeHtml(a.title + ' ' + a.artist) + '" onclick="bzrMusicQuickFilter(this.getAttribute(\'data-q\'))">'
          + (art ? '<img src="' + _bzrEscapeHtml(art) + '" alt="">' : '<div style="height:132px;border-radius:8px;background:#262626;display:flex;align-items:center;justify-content:center;font-size:34px">💿</div>')
          + '<div style="font-size:12px;font-weight:700;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(a.title) + '</div>'
          + '<div style="font-size:11px;color:#a1a1aa">' + _bzrEscapeHtml(a.artist) + '</div></div>';
      }).join('') + '</div>';

  box.innerHTML = '<div>' + artistsHtml + '</div><div>' + newPlaylistsHtml + '</div><div>' + hotSongsHtml + '</div><div>' + podHtml + '</div><div>' + hotPlHtml + '</div><div>' + albHtml + '</div>';
}

// 9. Bazaar AudioBooks & Originals Hub
function bzrOpenAudioBooksHub() {
  _bzrShowOnlyFullHub('bzrAudioBooksHub');
  bzrUpdateSavedAudiobooksUi();
  if (!window._bzrAbLoaded) { window._bzrAbLoaded = true; bzrLoadAudioBooks('bestseller holiday audiobook'); }
}
function bzrSearchAudioBooks() {
  const q = (document.getElementById('bzrAbSearchInput')?.value || '').trim() || 'bestseller';
  bzrLoadAudioBooks(q);
}
function bzrClaimAudiobookOffer() {
  bzrStripeBuyNowItem({
    id: 'pass_spoken_3mo',
    name: 'Bazaar Spoken Pass (3 Months Intro · $0.99/mo + $20 Bonus)',
    price: '$2.97',
    numeric_price: 2.97,
    cat: 'spoken',
    is_digital: true
  });
}
function bzrBuySpokenBook(idx) {
  const item = window._bzrAudioLookup[idx];
  if (!item) return;
  const numP = Number(item.price || 7.99) > 0 ? Number(item.price || 7.99) : 7.99;
  bzrStripeBuyNowItem({
    id: 'spoken_' + idx,
    name: item.title + ' (Spoken Digital Audiobook)',
    price: '$' + numP.toFixed(2),
    numeric_price: numP,
    img: item.art || '',
    cat: 'spoken',
    is_digital: true
  });
}
function bzrGetSavedAudioBooks() {
  try { return JSON.parse(localStorage.getItem('bzrSavedAudioBooks') || '[]'); } catch (_) { return []; }
}
function bzrUpdateSavedAudiobooksUi() {
  const list = bzrGetSavedAudioBooks();
  const cEl = document.getElementById('bzrAbLibraryCount');
  const mEl = document.getElementById('bzrAbLibraryMini');
  if (cEl) cEl.textContent = String(list.length);
  if (mEl) mEl.innerHTML = list.length ? list.slice(0, 5).map(x => '<div>• ' + _bzrEscapeHtml(x.title) + '</div>').join('') : 'Tap &quot;+ Save&quot; on any title';
}
function bzrSaveAudioBook(idx) {
  const item = window._bzrAudioLookup[idx];
  if (!item) return;
  const list = bzrGetSavedAudioBooks();
  if (!list.some(x => x.title === item.title)) {
    list.unshift({ title: item.title, sub: item.sub, art: item.art });
    localStorage.setItem('bzrSavedAudioBooks', JSON.stringify(list.slice(0, 30)));
  }
  bzrUpdateSavedAudiobooksUi();
  showBzrToast('Saved &quot;' + item.title + '&quot; to your AudioBooks list!', '#3f6b54');
}
function bzrApplySpokenFilters() {
  const ed = document.querySelector('input[name="bzrSpokenEd"]:checked')?.value || 'bestseller';
  const dur = document.getElementById('bzrAbDurationSel')?.value || '';
  const lang = document.getElementById('bzrAbLangSel')?.value || 'US';
  const customQ = (document.getElementById('bzrAbSearchInput')?.value || '').trim();
  const durMap = { short: 'short story novella', medium: 'novel', epic: 'complete collection trilogy' };
  const edWord = ed === 'abridged' ? 'abridged classics' : (customQ || 'bestseller');
  const term = [edWord, durMap[dur] || ''].filter(Boolean).join(' ').trim();
  bzrLoadAudioBooks(term, lang);
}
const _BZR_SPOKEN_FALLBACK = [
  { collectionName: 'A Christmas Carol (Unabridged Classic)', artistName: 'Charles Dickens', artworkUrl100: '', collectionPrice: 0 },
  { collectionName: 'Think and Grow Rich', artistName: 'Napoleon Hill', artworkUrl100: '', collectionPrice: 4.99 },
  { collectionName: 'Meditations — Winter Translation', artistName: 'Marcus Aurelius', artworkUrl100: '', collectionPrice: 2.99 },
  { collectionName: 'Pride and Prejudice', artistName: 'Jane Austen', artworkUrl100: '', collectionPrice: 0 },
  { collectionName: 'The Art of War', artistName: 'Sun Tzu', artworkUrl100: '', collectionPrice: 1.99 },
  { collectionName: 'The Great Gatsby (Audio Edition)', artistName: 'F. Scott Fitzgerald', artworkUrl100: '', collectionPrice: 3.99 }
];
async function bzrLoadAudioBooks(term, country) {
  const box = document.getElementById('bzrAudioBooksBody');
  if (!box) return;
  const storeCountry = country || document.getElementById('bzrAbLangSel')?.value || 'US';
  box.innerHTML = '<div style="font-size:13px;color:#6b655e">Loading Bazaar Spoken editions…</div>';
  const [premRaw, holRaw] = await Promise.all([
    _bzrItunesJsonp({ term: term || 'bestseller', media: 'audiobook', country: storeCountry, limit: 10 }),
    _bzrItunesJsonp({ term: 'christmas holiday mystery', media: 'audiobook', country: storeCountry, limit: 10 })
  ]);
  const prem = (premRaw && premRaw.length) ? premRaw : _BZR_SPOKEN_FALLBACK;
  const hol = (holRaw && holRaw.length) ? holRaw : _BZR_SPOKEN_FALLBACK.slice().reverse();
  const renderShelf = (heading, items) => {
    if (!items.length) return '';
    return '<div><h3 style="font-family:var(--serif);font-size:18px;font-weight:700;color:#1c1917;margin:0 0 10px">' + _bzrEscapeHtml(heading) + '</h3>'
      + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px">'
      + items.map(b => {
          const art = (b.artworkUrl100 || '').replace('100x100', '300x300');
          const title = b.collectionName || b.trackName || 'Audiobook';
          const author = b.artistName || 'Bazaar Originals';
          const abPrice = Number(b.collectionPrice || 0) > 0 ? Number(b.collectionPrice) : 7.99;
          const idx = window._bzrAudioLookup.push({ title, sub: author, art, previewUrl: b.previewUrl || '', price: abPrice }) - 1;
          return '<div style="border:1px solid rgba(28,25,23,.10);border-radius:12px;padding:10px;display:flex;flex-direction:column;background:#fff">'
            + (art ? '<img src="' + _bzrEscapeHtml(art) + '" alt="" style="width:100%;height:140px;object-fit:cover;border-radius:8px;margin-bottom:8px">' : '<div style="height:140px;background:#fef3c7;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:40px;margin-bottom:8px">📖</div>')
            + '<div style="font-size:12px;font-weight:700;color:#1c1917;height:32px;overflow:hidden">' + _bzrEscapeHtml(title) + '</div>'
            + '<div style="font-size:11px;color:#6b655e;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(author) + '</div>'
            + '<div style="margin-top:4px"><span style="background:#b85c38;color:#fff;font-size:9.5px;font-weight:800;padding:2px 6px;border-radius:4px">Editor\'s Pick</span></div>'
            + '<div style="font-size:11.5px;font-weight:700;color:#8c2332;margin-top:5px">$' + abPrice.toFixed(2) + ' · Own Digital Edition</div>'
            + '<div style="display:flex;gap:4px;margin-top:8px">'
            + '<button onclick="bzrPlayAudioIdx(' + idx + ')" style="flex:1;background:#1c1917;color:#fff;border:none;border-radius:6px;padding:5px 6px;font-size:10.5px;font-weight:700;cursor:pointer">▶ Sample</button>'
            + '<button onclick="bzrBuySpokenBook(' + idx + ')" style="background:#b85c38;color:#fff;border:none;border-radius:6px;padding:5px 7px;font-size:10.5px;font-weight:700;cursor:pointer">💳 Buy</button>'
            + '<button onclick="bzrSaveAudioBook(' + idx + ')" title="Save to List" style="background:#faf8f5;border:1px solid rgba(28,25,23,.18);color:#1c1917;border-radius:6px;padding:5px 7px;font-size:10.5px;font-weight:700;cursor:pointer">+</button>'
            + '</div></div>';
        }).join('') + '</div></div>';
  };
  const html = renderShelf('Most-Played in Bazaar Spoken', prem) + renderShelf('Winter & Holiday Originals', hol);
  box.innerHTML = html || '<div style="color:#6b655e;font-size:13px">Search above to discover audiobooks and play samples.</div>';
}

// 9b. Bazaar Books Hub (Digital eBooks + Free Full-Text Classics + Physical Print + Reader)
window._bzrBooksState = { fmt: 'all', genre: 'all', q: '' };
window._bzrBookLookup = [];
window._bzrReaderFontPx = 15;
window._bzrActiveReaderBook = null;
const _BZR_BOOK_GENRE_MAP = {
  all: { q: 'bestseller fiction history', sub: 'all' },
  fiction: { q: 'literary fiction novel', sub: 'fiction' },
  business: { q: 'business strategy wealth finance', sub: 'business' },
  scifi: { q: 'science fiction fantasy', sub: 'fiction' },
  selfgrowth: { q: 'self improvement habits mindset', sub: 'nonfiction' },
  mystery: { q: 'mystery thriller detective', sub: 'mystery' },
  nonfiction: { q: 'history culture biography essays', sub: 'nonfiction' },
  art: { q: 'art architecture design photography', sub: 'art' },
  cooking: { q: 'cookbook culinary recipes baking', sub: 'cooking' },
  comics: { q: 'graphic novel comics', sub: 'comics' },
  under20: { q: 'paperback classic fiction', sub: 'under20' }
};
function _bzrGetDigitalShelf() {
  try { return JSON.parse(localStorage.getItem('bzrDigitalBooksLibrary') || '[]'); } catch (_) { return []; }
}
function _bzrRenderDigitalShelfBar() {
  const list = _bzrGetDigitalShelf();
  const cEl = document.getElementById('bzrDigitalShelfCount');
  const iEl = document.getElementById('bzrDigitalShelfInline');
  if (cEl) cEl.textContent = String(list.length);
  if (iEl) {
    if (!list.length) {
      iEl.innerHTML = 'Save any Digital eBook or Free Classic for instant access';
    } else {
      iEl.innerHTML = list.slice(0, 5).map((b, i) => '<button onclick="bzrOpenSavedBook(' + i + ')" style="background:#fff;border:1px solid rgba(28,25,23,.14);border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;color:#1c1917;cursor:pointer;margin-right:4px">📖 ' + _bzrEscapeHtml(b.name.slice(0, 22)) + '</button>').join('');
    }
  }
}
function bzrOpenSavedBook(savedIdx) {
  const list = _bzrGetDigitalShelf();
  const b = list[savedIdx];
  if (!b) return;
  const idx = window._bzrBookLookup.push(b) - 1;
  bzrOpenBookReader(idx);
}
function bzrSaveDigitalBook(idx) {
  const b = window._bzrBookLookup[idx];
  if (!b) return;
  const list = _bzrGetDigitalShelf();
  if (!list.some(x => x.id === b.id)) {
    list.unshift(b);
    localStorage.setItem('bzrDigitalBooksLibrary', JSON.stringify(list.slice(0, 40)));
  }
  _bzrRenderDigitalShelfBar();
  showBzrToast('Saved "' + b.name.slice(0, 28) + '" to My Digital Shelf!', '#3f6b54');
}
function bzrAddDigitalBookToCart(idx) {
  const b = window._bzrBookLookup[idx];
  if (!b) return;
  const numP = Number(b.numeric_price || 0);
  if (numP <= 0) { bzrSaveDigitalBook(idx); bzrOpenBookReader(idx); return; }
  const prod = {
    id: String(b.id),
    name: b.name + ' (Digital eBook)',
    title: b.name + ' (Digital eBook)',
    brand: 'Bazaar Books',
    cat: 'books',
    price: '$' + numP.toFixed(2),
    numeric_price: numP,
    img: b.img || '',
    image: b.img || '',
    supplier: 'Bazaar Digital Editions',
    format: 'Digital eBook',
    is_digital: true
  };
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts([prod]);
  if (typeof addToCart === 'function') addToCart(prod.id, prod.name);
}
function bzrBuyDigitalBookNow(idx) {
  const b = window._bzrBookLookup[idx];
  if (!b) return;
  const numP = Number(b.numeric_price || 0);
  if (numP <= 0) { bzrSaveDigitalBook(idx); bzrOpenBookReader(idx); return; }
  bzrStripeBuyNowItem({
    id: String(b.id),
    name: b.name + ' (Digital eBook)',
    title: b.name + ' (Digital eBook)',
    brand: 'Bazaar Books',
    cat: 'books',
    price: '$' + numP.toFixed(2),
    numeric_price: numP,
    img: b.img || '',
    image: b.img || '',
    is_digital: true
  });
}
function bzrOpenBooksHub() {
  const scEl = document.getElementById('bzrSearchScope');
  if (scEl) scEl.value = 'books';
  _bzrShowOnlyFullHub('bzrBooksHub');
  _bzrRenderDigitalShelfBar();
  bzrLoadBooksHub();
}
function bzrSearchBooksHub() {
  window._bzrBooksState.q = (document.getElementById('bzrBooksSearchInput')?.value || '').trim();
  bzrLoadBooksHub();
}
function bzrSelectBookFormat(btnEl, fmt) {
  if (btnEl) {
    btnEl.parentNode.querySelectorAll('.bzr-vr-pill').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
  window._bzrBooksState.fmt = fmt || 'all';
  bzrLoadBooksHub();
}
function bzrSelectBookGenre(btnEl, genre) {
  if (btnEl) {
    btnEl.parentNode.querySelectorAll('.bzr-vr-pill').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
  window._bzrBooksState.genre = genre || 'all';
  bzrLoadBooksHub();
}
function bzrAddSpokenBookToCart(idx) {
  const item = window._bzrAudioLookup[idx];
  if (!item) return;
  const numP = Number(item.price || 7.99) > 0 ? Number(item.price || 7.99) : 7.99;
  const prod = {
    id: 'spoken_' + idx,
    name: item.title + ' (Spoken Audiobook)',
    title: item.title + ' (Spoken Audiobook)',
    brand: 'Bazaar Spoken',
    cat: 'spoken',
    price: '$' + numP.toFixed(2),
    numeric_price: numP,
    img: item.art || '',
    image: item.art || '',
    supplier: 'Bazaar Spoken Editions',
    format: 'Spoken Audiobook',
    is_digital: true
  };
  if (typeof _rememberRealProducts === 'function') _rememberRealProducts([prod]);
  if (typeof addToCart === 'function') addToCart(prod.id, prod.name);
}
window._bzrReaderSpeaking = false;
function bzrStopReaderSpeak() {
  window._bzrReaderSpeaking = false;
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  const btn = document.getElementById('bzrReaderSpeakBtn');
  if (btn) btn.textContent = '🔊 Read Aloud';
}
function bzrToggleReaderSpeak() {
  if (window._bzrReaderSpeaking) {
    bzrStopReaderSpeak();
    return;
  }
  const b = window._bzrActiveReaderBook;
  if (!b) return;
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    showBzrToast('Browser Read-Aloud voice is not supported in this browser.', '#b85c38');
    return;
  }
  try { window.speechSynthesis.cancel(); } catch (_) {}
  const spokenText = (b.name || 'Digital Edition') + ', by ' + (b.author || 'Bazaar Author') + '. ' + (b.description || '');
  const utt = new SpeechSynthesisUtterance(spokenText.slice(0, 3500));
  utt.rate = Number(document.getElementById('bzrReaderSpeed')?.value || 1) || 1;
  utt.onend = () => {
    window._bzrReaderSpeaking = false;
    const btn = document.getElementById('bzrReaderSpeakBtn');
    if (btn) btn.textContent = '🔊 Read Aloud';
  };
  utt.onerror = () => {
    window._bzrReaderSpeaking = false;
    const btn = document.getElementById('bzrReaderSpeakBtn');
    if (btn) btn.textContent = '🔊 Read Aloud';
  };
  window._bzrReaderSpeaking = true;
  const btn = document.getElementById('bzrReaderSpeakBtn');
  if (btn) btn.textContent = '⏹ Stop Voice';
  window.speechSynthesis.speak(utt);
}
function bzrUpdateReaderSpeed() {
  if (!window._bzrReaderSpeaking) return;
  bzrStopReaderSpeak();
  setTimeout(bzrToggleReaderSpeak, 80);
}
function bzrOpenBookReader(idx, autoSpeak) {
  const b = window._bzrBookLookup[idx];
  if (!b) return;
  bzrStopReaderSpeak();
  window._bzrActiveReaderBook = b;
  const modal = document.getElementById('bzrBookReaderModal');
  const tEl = document.getElementById('bzrReaderTitle');
  const aEl = document.getElementById('bzrReaderAuthor');
  const bodyEl = document.getElementById('bzrReaderBody');
  const footEl = document.getElementById('bzrReaderFooter');
  if (!modal || !bodyEl) return;
  if (tEl) tEl.textContent = b.name || 'Digital Edition';
  if (aEl) aEl.textContent = (b.author || 'Bazaar Books') + (b.format_label ? ' · ' + b.format_label : '');
  const desc = b.description || 'Enjoy this curated Bazaar Books digital edition. Adjust paper, sepia, or night theme and font size above for comfortable reading.';
  const linksHtml = (b.read_url || b.epub_url)
    ? '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;padding:12px;background:rgba(184,92,56,.08);border:1px solid rgba(184,92,56,.22);border-radius:10px">'
      + (b.read_url ? '<a href="' + _bzrEscapeHtml(b.read_url) + '" target="_blank" rel="noopener" style="background:#1c1917;color:#fff;text-decoration:none;border-radius:999px;padding:7px 14px;font-size:12px;font-weight:700">📖 Open Full Digital Book (HTML) ↗</a>' : '')
      + (b.epub_url ? '<a href="' + _bzrEscapeHtml(b.epub_url) + '" target="_blank" rel="noopener" style="background:#3f6b54;color:#fff;text-decoration:none;border-radius:999px;padding:7px 14px;font-size:12px;font-weight:700">⬇ Download EPUB ↗</a>' : '')
      + '</div>'
    : '';
  const spokenMatchHtml = '<div id="bzrReaderSpokenMatch" style="margin:12px 0;padding:10px 12px;background:rgba(28,25,23,.05);border:1px solid rgba(28,25,23,.12);border-radius:10px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:12px"><span>🎧 Checking for official Spoken Audio edition…</span><button onclick="bzrToggleReaderSpeak()" style="background:#1c1917;color:#f5d061;border:none;border-radius:999px;padding:5px 12px;font-size:11.5px;font-weight:800;cursor:pointer">🔊 Read Aloud Now</button></div>';
  bodyEl.style.fontSize = (window._bzrReaderFontPx || 15) + 'px';
  bodyEl.innerHTML = '<div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:16px;align-items:flex-start">'
    + (b.img ? '<img src="' + _bzrEscapeHtml(b.img) + '" alt="" style="width:110px;height:160px;object-fit:cover;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.15);flex-shrink:0">' : '')
    + '<div style="flex:1;min-width:210px"><div style="font-size:11px;font-weight:800;color:#b85c38;text-transform:uppercase;margin-bottom:6px">' + _bzrEscapeHtml(b.format_label || 'Digital Edition') + '</div>'
    + '<h3 style="font-family:var(--serif);font-size:21px;font-weight:800;margin:0 0 6px">' + _bzrEscapeHtml(b.name) + '</h3>'
    + '<div style="font-size:13px;opacity:.8;margin-bottom:10px">By ' + _bzrEscapeHtml(b.author || 'Bazaar Author') + '</div>'
    + (b.genres && b.genres.length ? '<div style="font-size:11.5px;opacity:.75">' + _bzrEscapeHtml(b.genres.slice(0, 3).join(' · ')) + '</div>' : '')
    + '</div></div>'
    + spokenMatchHtml
    + linksHtml
    + '<div style="border-top:1px solid rgba(120,113,108,.22);padding-top:14px;white-space:pre-line">' + _bzrEscapeHtml(desc) + '</div>';
  if (footEl) {
    footEl.innerHTML = '<div style="font-size:13px;font-weight:800">' + (b.numeric_price > 0 ? 'Digital Edition: $' + Number(b.numeric_price).toFixed(2) : '🆓 Free Full-Text Classic') + '</div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + '<button onclick="bzrSaveDigitalBook(' + idx + ')" style="background:#fff;color:#1c1917;border:1px solid rgba(28,25,23,.20);border-radius:999px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer">+ Save to My Digital Shelf</button>'
      + (b.numeric_price > 0 ? '<button onclick="bzrAddDigitalBookToCart(' + idx + ')" style="background:#1c1917;color:#fff;border:none;border-radius:999px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer">+ Cart</button><button onclick="bzrCloseBookReader();bzrBuyDigitalBookNow(' + idx + ')" style="background:#b85c38;color:#fff;border:none;border-radius:999px;padding:7px 16px;font-size:12px;font-weight:800;cursor:pointer">💳 Buy Digital Now (Stripe)</button>' : '')
      + '</div>';
  }
  modal.style.display = 'flex';
  _bzrItunesJsonp({ term: (b.name || '') + ' ' + (b.author || ''), media: 'audiobook', limit: 1 }).then(hits => {
    const matchBox = document.getElementById('bzrReaderSpokenMatch');
    if (!matchBox) return;
    const hit = Array.isArray(hits) && hits[0];
    if (hit) {
      const spPrice = Number(hit.collectionPrice || 0) > 0 ? Number(hit.collectionPrice) : 7.99;
      const aIdx = window._bzrAudioLookup.push({
        title: hit.collectionName || hit.trackName || b.name,
        sub: hit.artistName || b.author || 'Bazaar Spoken',
        art: (hit.artworkUrl100 || b.img || '').replace('100x100', '300x300'),
        previewUrl: hit.previewUrl || '',
        price: spPrice
      }) - 1;
      matchBox.innerHTML = '<span>🎧 <strong>Spoken Audio Edition Available</strong> · ' + _bzrEscapeHtml((hit.collectionName || b.name).slice(0, 36)) + '</span>'
        + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
        + '<button onclick="bzrPlayAudioIdx(' + aIdx + ')" style="background:#1c1917;color:#fff;border:none;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer">▶ Play 30s Sample</button>'
        + '<button onclick="bzrCloseBookReader();bzrBuySpokenBook(' + aIdx + ')" style="background:#b85c38;color:#fff;border:none;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer">💳 Buy Spoken ($' + spPrice.toFixed(2) + ')</button>'
        + '<button onclick="bzrToggleReaderSpeak()" style="background:#f5d061;color:#1c1917;border:none;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:800;cursor:pointer">🔊 Read Aloud</button>'
        + '</div>';
    } else {
      matchBox.innerHTML = '<span>🔊 <strong>Instant Voice Narration Ready</strong> — Listen to this book directly in Bazaar Reader</span>'
        + '<button onclick="bzrToggleReaderSpeak()" style="background:#1c1917;color:#f5d061;border:none;border-radius:999px;padding:5px 12px;font-size:11.5px;font-weight:800;cursor:pointer">🔊 Read Aloud Now</button>';
    }
  }).catch(() => {});
  if (autoSpeak === true) {
    setTimeout(() => { if (!window._bzrReaderSpeaking) bzrToggleReaderSpeak(); }, 150);
  }
}
function bzrCloseBookReader() {
  bzrStopReaderSpeak();
  const modal = document.getElementById('bzrBookReaderModal');
  if (modal) modal.style.display = 'none';
}
function bzrSetReaderTheme(mode) {
  const card = document.getElementById('bzrReaderCard');
  if (!card) return;
  if (mode === 'night') { card.style.background = '#18181b'; card.style.color = '#f4f4f5'; }
  else if (mode === 'sepia') { card.style.background = '#f5ecd8'; card.style.color = '#3b2414'; }
  else { card.style.background = '#ffffff'; card.style.color = '#1c1917'; }
}
function bzrStepReaderFont(delta) {
  window._bzrReaderFontPx = Math.max(12, Math.min(22, (window._bzrReaderFontPx || 15) + delta));
  const body = document.getElementById('bzrReaderBody');
  if (body) body.style.fontSize = window._bzrReaderFontPx + 'px';
}
async function bzrLoadBooksHub() {
  const box = document.getElementById('bzrBooksContent');
  if (!box) return;
  const st = window._bzrBooksState || { fmt: 'all', genre: 'all', q: '' };
  const gCfg = _BZR_BOOK_GENRE_MAP[st.genre] || _BZR_BOOK_GENRE_MAP.all;
  const searchTerm = st.q || gCfg.q;
  box.innerHTML = '<div style="font-size:13px;color:#6b655e;padding:18px">Loading Digital eBooks, Spoken Audiobooks, Free Classics &amp; Physical Print Books…</div>';
  const needDigital = st.fmt === 'all' || st.fmt === 'digital';
  const needSpoken = st.fmt === 'all' || st.fmt === 'spoken';
  const needFree = st.fmt === 'all' || st.fmt === 'free_digital';
  const needPrint = st.fmt === 'all' || st.fmt === 'print';
  const printUrl = '/api/adapters/seasonal-tech?cat=books'
    + (gCfg.sub && gCfg.sub !== 'all' ? '&sub=' + encodeURIComponent(gCfg.sub) : '')
    + (st.q ? '&q=' + encodeURIComponent(st.q) : '')
    + '&limit=24';
  const freeUrl = '/api/adapters/seasonal-tech?mode=ebooks&limit=12' + (st.q ? '&q=' + encodeURIComponent(st.q) : '');
  const [digRaw, spokenRaw, freeRes, printRes] = await Promise.all([
    needDigital ? _bzrItunesJsonp({ term: searchTerm, media: 'ebook', limit: 14 }) : Promise.resolve([]),
    needSpoken ? _bzrItunesJsonp({ term: searchTerm, media: 'audiobook', limit: 14 }) : Promise.resolve([]),
    needFree ? fetch(freeUrl).then(r => r.json()).catch(() => ({})) : Promise.resolve({}),
    needPrint ? fetch(printUrl).then(r => r.json()).catch(() => ({})) : Promise.resolve({})
  ]);
  window._bzrBookLookup = [];
  let html = '';

  if (needDigital) {
    let ebooks = (digRaw || []).map(b => {
      const numP = Number(b.price || 0);
      return {
        id: 'ebook_' + (b.trackId || b.collectionId || Math.random().toString(36).slice(2, 8)),
        name: b.trackName || b.collectionName || 'Digital eBook',
        author: b.artistName || 'Bazaar Author',
        img: (b.artworkUrl100 || b.artworkUrl60 || '').replace('100x100', '300x300'),
        numeric_price: numP,
        price: numP > 0 ? '$' + numP.toFixed(2) : 'Free',
        format: 'digital',
        format_label: '📱 Digital eBook',
        genres: Array.isArray(b.genres) ? b.genres : ['eBook'],
        description: String(b.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      };
    });
    if (st.genre === 'under20') ebooks = ebooks.filter(x => x.numeric_price <= 20);
    if (ebooks.length) {
      html += '<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="font-family:var(--serif);font-size:19px;font-weight:700;margin:0">📱 Digital eBooks — Instant Delivery</h3><span style="font-size:11.5px;color:#6b655e">' + ebooks.length + ' digital titles</span></div>'
        + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px">'
        + ebooks.map(b => {
            const idx = window._bzrBookLookup.push(b) - 1;
            return '<div style="border:1px solid rgba(28,25,23,.10);border-radius:12px;padding:10px;display:flex;flex-direction:column;background:#fff">'
              + (b.img ? '<img src="' + _bzrEscapeHtml(b.img) + '" alt="" style="width:100%;height:168px;object-fit:contain;background:#faf8f5;border-radius:8px;margin-bottom:8px" loading="lazy">' : '<div style="height:168px;background:#faf8f5;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:38px;margin-bottom:8px">📱</div>')
              + '<span style="display:inline-block;width:fit-content;background:#1e3a2f;color:#fff;font-size:9.5px;font-weight:800;padding:2px 6px;border-radius:4px;margin-bottom:5px">📱 Digital eBook</span>'
              + '<div style="font-size:12px;font-weight:700;color:#1c1917;height:34px;overflow:hidden;line-height:1.35">' + _bzrEscapeHtml(b.name) + '</div>'
              + '<div style="font-size:11px;color:#6b655e;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(b.author) + '</div>'
              + '<div style="font-size:13.5px;font-weight:800;color:#1c1917;margin-top:6px">' + _bzrEscapeHtml(b.price) + '</div>'
              + '<div style="display:flex;gap:4px;margin-top:auto;padding-top:8px">'
              + '<button onclick="bzrOpenBookReader(' + idx + ')" style="flex:1;background:#1c1917;color:#fff;border:none;border-radius:6px;padding:6px 5px;font-size:10.5px;font-weight:700;cursor:pointer">📖 Read</button>'
              + '<button onclick="bzrOpenBookReader(' + idx + ',true)" title="Read Aloud / Spoken" style="background:#f5d061;color:#1c1917;border:none;border-radius:6px;padding:6px 6px;font-size:10.5px;font-weight:800;cursor:pointer">🔊</button>'
              + (b.numeric_price > 0 ? '<button onclick="bzrBuyDigitalBookNow(' + idx + ')" style="background:#b85c38;color:#fff;border:none;border-radius:6px;padding:6px 7px;font-size:10.5px;font-weight:700;cursor:pointer">💳 Buy</button>' : '')
              + '<button onclick="bzrAddDigitalBookToCart(' + idx + ')" title="Add to Cart" style="background:#f3efe9;color:#1c1917;border:1px solid rgba(28,25,23,.14);border-radius:6px;padding:6px 6px;font-size:10.5px;font-weight:700;cursor:pointer">+ Cart</button>'
              + '<button onclick="bzrSaveDigitalBook(' + idx + ')" title="Save to Shelf" style="background:#faf8f5;border:1px solid rgba(28,25,23,.18);color:#1c1917;border-radius:6px;padding:6px 6px;font-size:10.5px;font-weight:700;cursor:pointer">+</button>'
              + '</div></div>';
          }).join('') + '</div></div>';
    }
  }

  if (needSpoken) {
    let spList = (spokenRaw && spokenRaw.length) ? spokenRaw : _BZR_SPOKEN_FALLBACK;
    if (st.genre === 'under20') {
      spList = spList.filter(b => Number(b.collectionPrice || 7.99) <= 20);
    }
    if (spList.length) {
      html += '<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="font-family:var(--serif);font-size:19px;font-weight:700;margin:0">🎧 Spoken Audiobooks — Listen &amp; Own</h3><span style="font-size:11.5px;color:#b85c38;font-weight:700">' + spList.length + ' spoken titles · Instant $0 delivery</span></div>'
        + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px">'
        + spList.map(b => {
            const art = (b.artworkUrl100 || '').replace('100x100', '300x300');
            const title = b.collectionName || b.trackName || 'Spoken Audiobook';
            const author = b.artistName || 'Bazaar Spoken';
            const spPrice = Number(b.collectionPrice || 0) > 0 ? Number(b.collectionPrice) : 7.99;
            const aIdx = window._bzrAudioLookup.push({ title, sub: author, art, previewUrl: b.previewUrl || '', price: spPrice }) - 1;
            return '<div style="border:1px solid rgba(184,92,56,.22);border-radius:12px;padding:10px;display:flex;flex-direction:column;background:#fff">'
              + (art ? '<img src="' + _bzrEscapeHtml(art) + '" alt="" style="width:100%;height:158px;object-fit:contain;background:#faf8f5;border-radius:8px;margin-bottom:8px" loading="lazy">' : '<div style="height:158px;background:#fef3c7;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:38px;margin-bottom:8px">🎧</div>')
              + '<span style="display:inline-block;width:fit-content;background:#b85c38;color:#fff;font-size:9.5px;font-weight:800;padding:2px 6px;border-radius:4px;margin-bottom:5px">🎧 Spoken Audio</span>'
              + '<div style="font-size:12px;font-weight:700;color:#1c1917;height:34px;overflow:hidden;line-height:1.35">' + _bzrEscapeHtml(title) + '</div>'
              + '<div style="font-size:11px;color:#6b655e;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(author) + '</div>'
              + '<div style="font-size:13.5px;font-weight:800;color:#8c2332;margin-top:6px">$' + spPrice.toFixed(2) + '</div>'
              + '<div style="display:flex;gap:4px;margin-top:auto;padding-top:8px">'
              + '<button onclick="bzrPlayAudioIdx(' + aIdx + ')" style="flex:1;background:#1c1917;color:#fff;border:none;border-radius:6px;padding:6px 5px;font-size:10.5px;font-weight:700;cursor:pointer">▶ Sample</button>'
              + '<button onclick="bzrBuySpokenBook(' + aIdx + ')" style="background:#b85c38;color:#fff;border:none;border-radius:6px;padding:6px 7px;font-size:10.5px;font-weight:700;cursor:pointer">💳 Buy</button>'
              + '<button onclick="bzrAddSpokenBookToCart(' + aIdx + ')" title="Add to Cart" style="background:#f3efe9;color:#1c1917;border:1px solid rgba(28,25,23,.14);border-radius:6px;padding:6px 6px;font-size:10.5px;font-weight:700;cursor:pointer">+ Cart</button>'
              + '<button onclick="bzrSaveAudioBook(' + aIdx + ')" title="Save to Spoken List" style="background:#faf8f5;border:1px solid rgba(28,25,23,.18);color:#1c1917;border-radius:6px;padding:6px 6px;font-size:10.5px;font-weight:700;cursor:pointer">+</button>'
              + '</div></div>';
          }).join('') + '</div></div>';
    }
  }

  if (needFree) {
    const freeList = (freeRes.products || []).map(b => ({
      id: b.id,
      name: b.name || 'Digital Classic',
      author: b.author || 'Classic Author',
      img: b.img || '',
      numeric_price: 0,
      price: 'Free',
      format: 'free_digital',
      format_label: '🆓 Free Full-Text Classic',
      genres: b.genres || ['Public Domain Classic'],
      read_url: b.read_url || '',
      epub_url: b.epub_url || '',
      description: 'Complete full-text digital classic from the Bazaar Open Library. Open directly in HTML reader format or download EPUB for offline e-readers.'
    }));
    if (freeList.length) {
      html += '<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="font-family:var(--serif);font-size:19px;font-weight:700;margin:0">🆓 Free Full-Text Digital Classics</h3><span style="font-size:11.5px;color:#3f6b54;font-weight:700">Instant Read &amp; EPUB Download</span></div>'
        + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px">'
        + freeList.map(b => {
            const idx = window._bzrBookLookup.push(b) - 1;
            return '<div style="border:1px solid rgba(63,107,84,.25);border-radius:12px;padding:10px;display:flex;flex-direction:column;background:#faf8f5">'
              + (b.img ? '<img src="' + _bzrEscapeHtml(b.img) + '" alt="" style="width:100%;height:154px;object-fit:contain;background:#fff;border-radius:8px;margin-bottom:8px" loading="lazy">' : '<div style="height:154px;background:#fef3c7;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:38px;margin-bottom:8px">📜</div>')
              + '<span style="display:inline-block;width:fit-content;background:#3f6b54;color:#fff;font-size:9.5px;font-weight:800;padding:2px 6px;border-radius:4px;margin-bottom:5px">🆓 Free Digital</span>'
              + '<div style="font-size:12px;font-weight:700;color:#1c1917;height:34px;overflow:hidden;line-height:1.35">' + _bzrEscapeHtml(b.name) + '</div>'
              + '<div style="font-size:11px;color:#6b655e;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + _bzrEscapeHtml(b.author) + '</div>'
              + '<div style="display:flex;gap:4px;margin-top:auto;padding-top:10px">'
              + '<button onclick="bzrOpenBookReader(' + idx + ')" style="flex:1;background:#1c1917;color:#fff;border:none;border-radius:6px;padding:6px 6px;font-size:10.5px;font-weight:700;cursor:pointer">📖 Read</button>'
              + '<button onclick="bzrOpenBookReader(' + idx + ',true)" title="Read Aloud" style="background:#f5d061;color:#1c1917;border:none;border-radius:6px;padding:6px 6px;font-size:10.5px;font-weight:800;cursor:pointer">🔊</button>'
              + '<button onclick="bzrSaveDigitalBook(' + idx + ')" style="background:#fff;border:1px solid rgba(28,25,23,.18);color:#1c1917;border-radius:6px;padding:6px 6px;font-size:10.5px;font-weight:700;cursor:pointer">+ Shelf</button>'
              + '</div></div>';
          }).join('') + '</div></div>';
    }
  }

  if (needPrint) {
    const printList = (printRes.products || []).filter(p => (p.img || p.image));
    if (typeof _bzrRememberMiniProducts === 'function') _bzrRememberMiniProducts(printList);
    if (printList.length) {
      html += '<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="font-family:var(--serif);font-size:19px;font-weight:700;margin:0">📖 Physical Print Books — Hardcover, Paperback, Art &amp; Cookbooks</h3><span style="font-size:11.5px;color:#6b655e">' + (printRes.total || printList.length) + ' print editions in stock</span></div>'
        + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:12px">'
        + printList.map(p => {
            const pid = _bzrEscapeHtml(String(p.id));
            const title = _bzrEscapeHtml(p.name || 'Print Book');
            const numP = Number(p.numeric_price || 0);
            return '<div style="border:1px solid rgba(28,25,23,.10);border-radius:12px;padding:10px;display:flex;flex-direction:column;background:#fff;cursor:pointer" data-pid="' + pid + '" onclick="_bzrOpenMiniProduct(this.getAttribute(\'data-pid\'))">'
              + '<img src="' + _bzrEscapeHtml(p.img || p.image) + '" alt="" style="width:100%;height:158px;object-fit:contain;background:#faf8f5;border-radius:8px;margin-bottom:8px" loading="lazy">'
              + '<span style="display:inline-block;width:fit-content;background:#8c2332;color:#fff;font-size:9.5px;font-weight:800;padding:2px 6px;border-radius:4px;margin-bottom:5px">📦 Print Edition</span>'
              + '<div style="font-size:12px;font-weight:700;color:#1c1917;height:34px;overflow:hidden;line-height:1.35">' + title + '</div>'
              + '<div style="font-size:11px;color:#6b655e;margin-top:2px">' + _bzrEscapeHtml(p.subcat || 'Bazaar Books') + '</div>'
              + '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:8px;gap:4px">'
              + '<strong style="font-size:14px;color:#1c1917">$' + numP.toFixed(2) + '</strong>'
              + '<div style="display:flex;gap:4px"><button data-pid="' + pid + '" onclick="event.stopPropagation();_bzrHaulQuickAdd(this.getAttribute(\'data-pid\'))" style="background:#faf8f5;border:1px solid rgba(28,25,23,.18);color:#1c1917;border-radius:6px;padding:5px 7px;font-size:10.5px;font-weight:700;cursor:pointer">+ Cart</button>'
              + '<button data-pid="' + pid + '" onclick="event.stopPropagation();_bzrQuickBuyMini(this.getAttribute(\'data-pid\'))" style="background:#1c1917;color:#fff;border:none;border-radius:6px;padding:5px 8px;font-size:10.5px;font-weight:700;cursor:pointer">Buy</button></div>'
              + '</div></div>';
          }).join('') + '</div></div>';
    }
  }

  box.innerHTML = html || '<div style="color:#6b655e;font-size:13px;padding:18px">No matching titles found — try clearing your search or choosing &quot;Featured&quot;.</div>';
}

// 10. Bazaar Registry & Gifting Hub
const _BZR_SEED_REGISTRIES = [
  { id: 'reg_holiday_1', occasion: 'Holiday', title: 'Bazaar Holiday Family Gift List', owner: 'Asiedu Family', items: [{ id: 'demo_h1', name: 'Cozy Winter Throw Blanket', price: '$49.99', img: '', purchased: false }] },
  { id: 'reg_baby_1', occasion: 'Baby', title: 'Baby Arrival Registry', owner: 'Jordan & Maya', items: [{ id: 'demo_b1', name: 'Organic Cotton Nursery Set', price: '$39.99', img: '', purchased: false }] },
  { id: 'reg_wed_1', occasion: 'Wedding', title: 'Home & Kitchen Wedding Registry', owner: 'Alex & Taylor', items: [{ id: 'demo_w1', name: 'Companion Tea Set Gift Box', price: '$66.00', img: '', purchased: false }] }
];
function _bzrLoadRegistries() {
  try {
    const raw = JSON.parse(localStorage.getItem('bzrUserRegistries') || 'null');
    if (Array.isArray(raw) && raw.length) return raw;
  } catch (_) {}
  localStorage.setItem('bzrUserRegistries', JSON.stringify(_BZR_SEED_REGISTRIES));
  return _BZR_SEED_REGISTRIES;
}
function _bzrSaveRegistries(list) {
  localStorage.setItem('bzrUserRegistries', JSON.stringify(list));
}
function bzrOpenRegistryHub(regId) {
  _bzrShowOnlyFullHub('bzrRegistryHub');
  if (regId) window._bzrActiveRegistryId = regId;
  bzrRenderRegistryManager();
}
function bzrRegFocusSearch() {
  document.getElementById('bzrRegSearchInput')?.focus();
}
function bzrOpenCreateRegistryForm(occasion) {
  const sel = document.getElementById('bzrRegOccasion');
  if (sel && occasion) sel.value = occasion;
  document.getElementById('bzrRegTitle')?.focus();
}
function bzrCreateRegistry() {
  const occasion = document.getElementById('bzrRegOccasion')?.value || 'Holiday';
  const title = (document.getElementById('bzrRegTitle')?.value || '').trim() || (occasion + ' Gift List');
  const owner = (document.getElementById('bzrRegOwner')?.value || '').trim() || 'Bazaar Member';
  const list = _bzrLoadRegistries();
  const id = 'reg_' + Date.now();
  list.unshift({ id, occasion, title, owner, items: [] });
  _bzrSaveRegistries(list);
  window._bzrActiveRegistryId = id;
  if (document.getElementById('bzrRegTitle')) document.getElementById('bzrRegTitle').value = '';
  bzrRenderRegistryManager();
  showBzrToast('Created registry &quot;' + title + '&quot;! Add products from any item page.', '#3f6b54');
}
function bzrSelectRegistry(id) {
  window._bzrActiveRegistryId = id;
  bzrRenderRegistryManager();
}
function bzrAddProductToRegistry(prod) {
  if (!prod) return;
  const list = _bzrLoadRegistries();
  const activeId = window._bzrActiveRegistryId || (list[0] && list[0].id);
  const target = list.find(r => r.id === activeId) || list[0];
  if (!target) return;
  if (!target.items.some(x => String(x.id) === String(prod.id))) {
    target.items.push({
      id: String(prod.id),
      name: String(prod.name || 'Gift Item'),
      price: String(prod.price || ('$' + _bbNumericPrice(prod).toFixed(2))),
      img: String(prod.img || prod.image || ''),
      purchased: false
    });
    _bzrSaveRegistries(list);
  }
  window._bzrActiveRegistryId = target.id;
  showBzrToast('Added to &quot;' + target.title + '&quot;!', '#9d174d');
}
function bzrBuyRegistryGift(regId, prodId) {
  const list = _bzrLoadRegistries();
  const reg = list.find(r => r.id === regId);
  const it = reg && reg.items.find(x => String(x.id) === String(prodId));
  if (!it) return;
  const numP = parseFloat(String(it.price || '0').replace(/[$,]/g, '')) || 29.99;
  try { sessionStorage.setItem('bzrPendingRegistryGift', JSON.stringify({ regId, prodId: it.id })); } catch (_) {}
  bzrStripeBuyNowItem({
    id: String(it.id),
    name: it.name + ' (Gift for ' + (reg.owner || 'Host') + ')',
    price: '$' + numP.toFixed(2),
    numeric_price: numP,
    img: it.img || '',
    cat: 'registry'
  });
}
function bzrCopyRegistryLink(id) {
  const url = window.location.origin + '/#registry=' + encodeURIComponent(id);
  navigator.clipboard?.writeText(url).catch(() => {});
  showBzrToast('Copied shareable Registry link: ' + url, '#1c1917');
}
function bzrRenderRegistryManager() {
  const list = _bzrLoadRegistries();
  const q = (document.getElementById('bzrRegSearchInput')?.value || '').trim().toLowerCase();
  const filtered = list.filter(r => !q || `${r.title} ${r.owner} ${r.occasion}`.toLowerCase().includes(q));
  const selBox = document.getElementById('bzrRegListSelector');
  if (selBox) {
    selBox.innerHTML = filtered.map(r => '<div onclick="bzrSelectRegistry(\'' + _bzrEscapeHtml(r.id) + '\')" style="padding:8px 10px;border-radius:8px;border:1px solid rgba(28,25,23,.12);background:' + (window._bzrActiveRegistryId === r.id ? '#fff7ed' : '#fff') + ';cursor:pointer;display:flex;justify-content:space-between;align-items:center"><div><strong style="font-size:12.5px">' + _bzrEscapeHtml(r.title) + '</strong><div style="font-size:11px;color:#6b655e">' + _bzrEscapeHtml(r.occasion) + ' · ' + _bzrEscapeHtml(r.owner) + '</div></div><span style="font-size:11px;font-weight:700;color:#b85c38">' + r.items.length + ' items</span></div>').join('') || '<div style="font-size:12px;color:#6b655e">No registries match search.</div>';
  }
  const active = list.find(r => r.id === window._bzrActiveRegistryId) || list[0];
  if (active) window._bzrActiveRegistryId = active.id;
  const detBox = document.getElementById('bzrRegActiveDetail');
  if (detBox && active) {
    detBox.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">'
      + '<div><span style="background:#f3efe9;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700">' + _bzrEscapeHtml(active.occasion) + '</span> <strong style="font-size:16px;margin-left:6px">' + _bzrEscapeHtml(active.title) + '</strong><div style="font-size:12px;color:#6b655e;margin-top:2px">Created by ' + _bzrEscapeHtml(active.owner) + '</div></div>'
      + '<div style="display:flex;gap:8px"><button onclick="bzrCopyRegistryLink(\'' + _bzrEscapeHtml(active.id) + '\')" style="background:#f3efe9;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer">🔗 Copy Share Link</button>'
      + '<button onclick="bzrExitFullHub()" style="background:#1c1917;color:#fff;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer">+ Browse Items to Add</button></div></div>'
      + (active.items.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px">'
        + active.items.map(it => '<div style="border:1px solid rgba(28,25,23,.09);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px">'
          + (it.img ? '<img src="' + _bzrEscapeHtml(it.img) + '" alt="" style="width:100%;height:105px;object-fit:contain;border-radius:6px">' : '<div style="height:64px;display:flex;align-items:center;justify-content:center;font-size:28px">🎁</div>')
          + '<div style="font-size:12.5px;font-weight:700">' + _bzrEscapeHtml(it.name) + '</div>'
          + '<div style="font-size:13px;font-weight:800;color:#b9382c">' + _bzrEscapeHtml(it.price || '') + '</div>'
          + '<button data-rid="' + _bzrEscapeHtml(active.id) + '" data-pid="' + _bzrEscapeHtml(it.id) + '" onclick="bzrBuyRegistryGift(this.getAttribute(\'data-rid\'),this.getAttribute(\'data-pid\'))" style="background:' + (it.purchased ? '#3f6b54' : '#facc15') + ';color:' + (it.purchased ? '#fff' : '#1c1917') + ';border:none;border-radius:8px;padding:7px;font-size:12px;font-weight:700;cursor:pointer">' + (it.purchased ? '✓ Purchased (Buy Again)' : '💳 Buy Gift (Stripe)') + '</button></div>').join('')
        + '</div>' : '<div style="font-size:12.5px;color:#6b655e;padding:12px">This gift list is empty. Open any Bazaar product and click <strong>🎀 + Add to Registry</strong>!</div>');
  }
}

// 11. Live Midnight Countdown + Registry URL Hash Deep-Link
(function() {
  function tickCountdown() {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    const diff = Math.max(0, Math.floor((end - now) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    const txt = h + ':' + m + ':' + s;
    document.querySelectorAll('.bzr-countdown-clock').forEach(el => { el.textContent = txt; });
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);
  if (typeof window !== 'undefined') {
    const h = window.location.hash || '';
    const routeMap = {
      '#holiday': bzrOpenHolidayDeals,
      '#gaming': bzrOpenGamingHub,
      '#beauty': bzrOpenBeautyHub,
      '#fashion': bzrOpenFashionHub,
      '#garage': bzrOpenGarageHub,
      '#pocket': bzrOpenHaulHub,
      '#charts': bzrOpenBestSellersHub,
      '#music': bzrOpenMusicHub,
      '#spoken': bzrOpenAudioBooksHub,
      '#books': bzrOpenBooksHub
    };
    if (h.startsWith('#registry=')) {
      const rid = decodeURIComponent(h.slice(10));
      setTimeout(() => bzrOpenRegistryHub(rid), 150);
    } else if (h === '#registry') {
      setTimeout(() => bzrOpenRegistryHub(), 150);
    } else if (routeMap[h]) {
      setTimeout(routeMap[h], 150);
    }
  }
})();

// 12. Step 2: Watchlist, Recently Viewed & Live Search Autocomplete
window._bzrAutocompleteCache = window._bzrAutocompleteCache || new Map();

function _bzrCompactSnapshot(prod) {
  if (!prod) return null;
  const np = typeof _bbNumericPrice === 'function' ? _bbNumericPrice(prod) : (parseFloat(String(prod.price || '0').replace(/[$,]/g, '')) || 0);
  return {
    id: String(prod.id || ''),
    name: String(prod.name || 'Bazaar Item'),
    price: (typeof prod.price === 'string' && prod.price) ? prod.price : ('$' + np.toFixed(2)),
    numeric_price: np,
    old_price: prod.old_price || '',
    img: prod.img || prod.image || (prod.images && prod.images[0] && prod.images[0].http_path) || '',
    cat: prod.cat || 'general',
    description: String(prod.description || '').slice(0, 260)
  };
}

function _bzrFindPersistedSnapshot(id) {
  const key = String(id);
  const storeKeys = ['bzrWatchlist', 'bzrRecentlyViewed', 'bzrSavedForLater'];
  for (const sk of storeKeys) {
    try {
      const arr = JSON.parse(localStorage.getItem(sk) || '[]');
      if (Array.isArray(arr)) {
        const hit = arr.find(x => String(x.id) === key);
        if (hit) return hit;
      }
    } catch (_) {}
  }
  return undefined;
}

function _bzrGetWatchlist() {
  try { return JSON.parse(localStorage.getItem('bzrWatchlist') || '[]') || []; } catch (_) { return []; }
}
function _bzrSaveWatchlist(arr) {
  try { localStorage.setItem('bzrWatchlist', JSON.stringify(arr || [])); } catch (_) {}
}
function bzrIsWatched(id) {
  const key = String(id);
  return _bzrGetWatchlist().some(x => String(x.id) === key);
}
function _bzrSyncPdpWatchBtn(id) {
  const btn = document.getElementById('bzrPdpWatchBtn');
  if (!btn) return;
  const saved = bzrIsWatched(id);
  btn.textContent = saved ? '♥ Saved in Watchlist' : '♡ Save to Watchlist';
  btn.style.background = saved ? '#fef2f2' : '#fff5f5';
  btn.style.borderColor = saved ? 'rgba(185,56,44,.42)' : 'rgba(185,56,44,.22)';
}
function _bzrSyncWatchlistUI() {
  const list = _bzrGetWatchlist();
  const ids = new Set(list.map(x => String(x.id)));
  const badge = document.getElementById('bzrWatchBadge');
  const mCount = document.getElementById('bzrWatchModalCount');
  if (badge) badge.textContent = String(list.length);
  if (mCount) mCount.textContent = String(list.length);
  document.querySelectorAll('.bzr-watch-btn[data-watch-id]').forEach(el => {
    const saved = ids.has(String(el.getAttribute('data-watch-id') || ''));
    el.classList.toggle('is-saved', saved);
    el.textContent = saved ? '♥' : '♡';
    el.title = saved ? 'Remove from Watchlist' : 'Save to Watchlist';
  });
  if (window._bzrActivePdpProd) _bzrSyncPdpWatchBtn(window._bzrActivePdpProd.id);
}
function bzrToggleWatchlist(id, btnEl) {
  const key = String(id);
  const list = _bzrGetWatchlist();
  const exists = list.some(x => String(x.id) === key);
  if (exists) {
    _bzrSaveWatchlist(list.filter(x => String(x.id) !== key));
    if (typeof showBzrToast === 'function') showBzrToast('Removed from Watchlist', '#6b655e');
  } else {
    const prod = _findProduct(key);
    if (!prod) return;
    const snap = _bzrCompactSnapshot(prod);
    list.unshift(snap);
    _bzrSaveWatchlist(list.slice(0, 60));
    if (typeof showBzrToast === 'function') showBzrToast('♥ Saved to Watchlist!', '#b9382c');
  }
  _bzrSyncWatchlistUI();
  if (document.getElementById('bzrWatchlistModal')?.classList.contains('open')) {
    bzrRenderWatchlistModal();
  }
}
function bzrOpenWatchlistModal() {
  bzrRenderWatchlistModal();
  document.getElementById('bzrWatchlistModal')?.classList.add('open');
}
function bzrCloseWatchlistModal() {
  document.getElementById('bzrWatchlistModal')?.classList.remove('open');
}
function bzrRenderWatchlistModal() {
  const body = document.getElementById('bzrWatchlistBody');
  if (!body) return;
  const list = _bzrGetWatchlist();
  const alerts = typeof _bzrGetPriceAlerts === 'function' ? _bzrGetPriceAlerts() : [];
  _bzrSyncWatchlistUI();
  const alertsHtml = alerts.length ? `
    <div style="margin-top:18px;padding-top:14px;border-top:1px dashed rgba(28,25,23,.14)">
      <div style="font-size:12px;font-weight:800;color:#1e40af;margin-bottom:8px">🔔 Active Price-Drop Alerts (${alerts.length})</div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${alerts.map(a => {
          const aid = String(a.productId || '').replace(/'/g, "\\'");
          return `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#eff6ff;border:1px solid rgba(37,99,235,.22);border-radius:10px;padding:9px 12px">
            <div style="min-width:0;flex:1">
              <div style="font-size:12px;font-weight:700;color:#1c1917;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${_bzrEscapeHtml(a.productName)}</div>
              <div style="font-size:11px;color:#1e40af">Target: <strong>$${Number(a.targetPrice || 0).toFixed(2)}</strong> · Current: $${Number(a.currentPrice || 0).toFixed(2)}</div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0">
              <button type="button" onclick="bzrCloseWatchlistModal();viewProduct('${aid}')" style="background:#fff;border:1px solid rgba(28,25,23,.14);border-radius:6px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer">View</button>
              <button type="button" onclick="bzrRemovePriceAlert('${aid}')" style="background:none;border:none;color:#b9382c;font-size:11px;font-weight:700;cursor:pointer">✕</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>` : '';
  if (!list.length) {
    body.innerHTML = `<div style="text-align:center;padding:${alerts.length ? '24px 16px' : '42px 16px'};color:#6b655e">
      <div style="font-size:40px;margin-bottom:10px">♡</div>
      <div style="font-size:15px;font-weight:700;color:#1c1917;margin-bottom:6px">Your Bazaar Watchlist is empty</div>
      <div style="font-size:12.5px">Click the ♡ heart on any product card or product page to save items here for quick access.</div>
    </div>` + alertsHtml;
    return;
  }
  body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px">` + list.map(item => {
    const p = _bbNumericPrice(item);
    const img = item.img && item.img.startsWith('http')
      ? `<img src="${item.img}" style="width:72px;height:72px;object-fit:cover;border-radius:8px;background:#f3efe9;flex-shrink:0" onerror="this.style.display='none'"/>`
      : `<div style="width:72px;height:72px;border-radius:8px;background:#f3efe9;display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0">🛍️</div>`;
    const sid = String(item.id).replace(/'/g, "\\'");
    const sname = String(item.name || '').replace(/'/g, "\\'");
    return `<div style="display:flex;gap:12px;background:#faf8f5;border:1px solid rgba(28,25,23,.09);border-radius:12px;padding:12px">
      ${img}
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
        <div style="font-size:12.5px;font-weight:700;color:#1c1917;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${_bzrEscapeHtml(item.name)}</div>
        <div style="font-size:14px;font-weight:800;color:#b85c38">$${p.toFixed(2)}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:4px">
          <button onclick="bzrCloseWatchlistModal();viewProduct('${sid}')" style="background:#fff;border:1px solid rgba(28,25,23,.14);color:#1c1917;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer">Quick View</button>
          <button onclick="addToCart('${sid}','${sname}')" style="background:#f3efe9;border:1px solid rgba(28,25,23,.14);color:#1c1917;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer">+ Cart</button>
          <button onclick="bzrCloseWatchlistModal();buyNow('${sid}','${sname}')" style="background:#1c1917;border:none;color:#fff;border-radius:6px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer">Buy</button>
          <button onclick="bzrToggleWatchlist('${sid}')" style="margin-left:auto;background:none;border:none;color:#b9382c;font-size:11px;font-weight:700;cursor:pointer">✕</button>
        </div>
      </div>
    </div>`;
  }).join('') + `</div>` + alertsHtml;
}
function bzrMoveAllWatchlistToCart() {
  const list = _bzrGetWatchlist();
  if (!list.length) {
    if (typeof showBzrToast === 'function') showBzrToast('Your Watchlist is empty', '#6b655e');
    return;
  }
  list.forEach(item => {
    const key = String(item.id);
    const existing = bzrCart.find(c => String(c.id) === key);
    if (existing) existing.qty = (Number(existing.qty) || 1) + 1;
    else bzrCart.push({ ...item, qty: 1 });
  });
  _bzrSaveCart();
  if (typeof _bzrUpdateBadge === 'function') _bzrUpdateBadge();
  bzrCloseWatchlistModal();
  openCart();
  if (typeof showBzrToast === 'function') showBzrToast('🛒 Added ' + list.length + ' saved items to Cart!', '#3f6b54');
}

function bzrRecordRecentlyViewed(prod) {
  const snap = _bzrCompactSnapshot(prod);
  if (!snap || !snap.id) return;
  try {
    const prev = JSON.parse(localStorage.getItem('bzrRecentlyViewed') || '[]') || [];
    const next = [snap, ...prev.filter(x => String(x.id) !== snap.id)].slice(0, 12);
    localStorage.setItem('bzrRecentlyViewed', JSON.stringify(next));
  } catch (_) {}
  bzrRenderRecentlyViewed();
}
function bzrRenderRecentlyViewed() {
  const sec = document.getElementById('bzrRecentlyViewedSection');
  const grid = document.getElementById('bzrRecentlyViewedGrid');
  if (!sec || !grid) return;
  let items = [];
  try { items = JSON.parse(localStorage.getItem('bzrRecentlyViewed') || '[]') || []; } catch (_) {}
  if (!items.length) { sec.style.display = 'none'; return; }
  sec.style.display = 'block';
  grid.innerHTML = items.map(item => {
    const p = _bbNumericPrice(item);
    const img = item.img && item.img.startsWith('http')
      ? `<img src="${item.img}" style="width:100%;height:112px;object-fit:cover;border-radius:7px;background:#f3efe9" onerror="this.style.display='none'"/>`
      : `<div style="width:100%;height:112px;border-radius:7px;background:#f3efe9;display:flex;align-items:center;justify-content:center;font-size:30px">🛍️</div>`;
    const sid = String(item.id).replace(/'/g, "\\'");
    const sname = String(item.name || '').replace(/'/g, "\\'");
    return `<div class="bzr-rv-card" onclick="viewProduct('${sid}')">
      ${img}
      <div style="font-size:12px;font-weight:600;color:#1c1917;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:31px">${_bzrEscapeHtml(item.name)}</div>
      <div style="font-size:13.5px;font-weight:800;color:#1c1917">$${p.toFixed(2)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:auto">
        <button onclick="event.stopPropagation();addToCart('${sid}','${sname}')" style="background:#fff;border:1px solid rgba(28,25,23,.14);color:#1c1917;border-radius:6px;padding:5px 4px;font-size:10.5px;font-weight:700;cursor:pointer">+ Cart</button>
        <button onclick="event.stopPropagation();buyNow('${sid}','${sname}')" style="background:#1c1917;border:none;color:#fff;border-radius:6px;padding:5px 4px;font-size:10.5px;font-weight:700;cursor:pointer">Buy</button>
      </div>
    </div>`;
  }).join('');
}
function bzrClearRecentlyViewed() {
  try { localStorage.removeItem('bzrRecentlyViewed'); } catch (_) {}
  bzrRenderRecentlyViewed();
}

let _bzrAcTimer = null;
let _bzrAcSeq = 0;
const _BZR_TRENDING_SEARCHES = ['Headphones', 'Mechanical Keyboard', 'Portable Power', 'Winter Coat', 'Glow Up Skincare', 'Gaming Mouse', 'Car Wax', 'Digital Books'];

function _bzrGetRecentSearches() {
  try { return JSON.parse(localStorage.getItem('bzrRecentSearches') || '[]') || []; } catch (_) { return []; }
}
function bzrRecordRecentSearch(q) {
  const term = String(q || '').trim();
  if (!term) return;
  try {
    const prev = _bzrGetRecentSearches().filter(x => String(x).toLowerCase() !== term.toLowerCase());
    localStorage.setItem('bzrRecentSearches', JSON.stringify([term, ...prev].slice(0, 6)));
  } catch (_) {}
}
function bzrClearRecentSearches() {
  try { localStorage.removeItem('bzrRecentSearches'); } catch (_) {}
  bzrOpenSearchAutocomplete();
}
function bzrSelectAutocompleteQuery(q) {
  const inp = document.getElementById('searchInput');
  if (inp) inp.value = q;
  bzrCloseSearchAutocomplete();
  doSearch();
}
function bzrCloseSearchAutocomplete() {
  document.getElementById('bzrSearchDropdown')?.classList.remove('open');
}
function _bzrRenderAutocompleteDropdown(q, apiProducts) {
  const dd = document.getElementById('bzrSearchDropdown');
  if (!dd) return;
  const term = String(q || '').trim();
  const recent = _bzrGetRecentSearches();
  let html = '';

  if (!term) {
    if (recent.length) {
      html += `<div class="bzr-ac-head"><span>Recent Searches</span><button onclick="event.stopPropagation();bzrClearRecentSearches()" style="background:none;border:none;color:#b85c38;font-size:10.5px;font-weight:700;cursor:pointer;text-transform:none">Clear</button></div>`;
      html += recent.map(r => `<div class="bzr-ac-row" onclick="bzrSelectAutocompleteQuery('${String(r).replace(/'/g, "\\'")}')"><span>🕒</span><span style="flex:1">${_bzrEscapeHtml(r)}</span></div>`).join('');
    }
    html += `<div class="bzr-ac-head"><span>Trending on Bazaar</span></div>`;
    html += `<div style="display:flex;flex-wrap:wrap;gap:6px;padding:6px 14px 12px">` +
      _BZR_TRENDING_SEARCHES.map(t => `<button type="button" onclick="bzrSelectAutocompleteQuery('${t.replace(/'/g, "\\'")}')" style="background:#f3efe9;border:1px solid rgba(28,25,23,.10);color:#1c1917;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:600;cursor:pointer">${_bzrEscapeHtml(t)}</button>`).join('') +
    `</div>`;
    dd.innerHTML = html;
    dd.classList.add('open');
    return;
  }

  const ql = term.toLowerCase();
  const localPool = [
    ...(typeof getRealCatalogPool === 'function' ? getRealCatalogPool() : []),
    ...(window._bzrApiProducts || []),
    ...(typeof DEMO_PRODUCTS !== 'undefined' ? DEMO_PRODUCTS : [])
  ];
  const mergedMap = new Map();
  localPool.forEach(p => {
    if (p && p.name && `${p.name} ${p.subcat || ''} ${p.category || ''}`.toLowerCase().includes(ql)) {
      mergedMap.set(String(p.id), p);
    }
  });
  if (Array.isArray(apiProducts)) {
    apiProducts.forEach(p => {
      if (p && p.id !== undefined) {
        window._bzrAutocompleteCache.set(String(p.id), p);
        mergedMap.set(String(p.id), p);
      }
    });
  }
  const hits = Array.from(mergedMap.values())
    .map(p => ({ p, s: _bzrClientMatchScore(p, term) }))
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 6)
    .map(x => x.p);
  const matchingTopics = _BZR_TRENDING_SEARCHES.filter(t => t.toLowerCase().includes(ql)).slice(0, 3);
  const escRegex = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const hlTitle = (name) => _bzrEscapeHtml(name).replace(new RegExp('(' + escRegex + ')', 'ig'), '<mark style="background:#fef3c7;color:#1c1917;padding:0 2px;border-radius:3px">$1</mark>');

  if (matchingTopics.length) {
    html += `<div class="bzr-ac-head"><span>Departments &amp; Topics</span></div>`;
    html += matchingTopics.map(t => `<div class="bzr-ac-row" data-ac-idx="1" onclick="bzrSelectAutocompleteQuery('${t.replace(/'/g, "\\'")}')"><span>🔎</span><span>${hlTitle(t)}</span></div>`).join('');
  }
  if (hits.length) {
    html += `<div class="bzr-ac-head"><span>Top Product Matches</span></div>`;
    html += hits.map(p => {
      const pr = _bbNumericPrice(p);
      const img = p.img && p.img.startsWith('http')
        ? `<img class="bzr-ac-thumb" src="${p.img}" onerror="this.style.display='none'"/>`
        : `<div class="bzr-ac-thumb" style="display:flex;align-items:center;justify-content:center;font-size:18px">🛍️</div>`;
      const sid = String(p.id).replace(/'/g, "\\'");
      return `<div class="bzr-ac-row" data-ac-idx="1" onclick="bzrCloseSearchAutocomplete();viewProduct('${sid}')">
        ${img}
        <div style="flex:1;min-width:0">
          <div style="font-size:12.5px;font-weight:600;color:#1c1917;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${hlTitle(p.name || 'Item')}</div>
          <div style="font-size:11px;color:#6b655e">${_bzrEscapeHtml((typeof _catLabel === 'function' ? _catLabel(p.cat) : p.cat) || 'Bazaar')}</div>
        </div>
        <div style="font-size:13px;font-weight:800;color:#b85c38;flex-shrink:0">$${pr.toFixed(2)}</div>
      </div>`;
    }).join('');
  }
  html += `<div class="bzr-ac-row" data-ac-idx="1" onclick="bzrSelectAutocompleteQuery('${term.replace(/'/g, "\\'")}')" style="border-top:1px solid rgba(28,25,23,.08);font-weight:700;color:#b85c38;justify-content:space-between">
    <span>Search all Bazaar for &ldquo;${_bzrEscapeHtml(term)}&rdquo;</span><span>→</span>
  </div>`;
  dd.innerHTML = html;
  dd.classList.add('open');
  window._bzrAcActiveIdx = -1;
}
function bzrOpenSearchAutocomplete() {
  const q = (document.getElementById('searchInput')?.value || '').trim();
  _bzrRenderAutocompleteDropdown(q, null);
}
function bzrHandleSearchKey(e) {
  const dd = document.getElementById('bzrSearchDropdown');
  const rows = dd && dd.classList.contains('open') ? Array.from(dd.querySelectorAll('.bzr-ac-row')) : [];
  if (e.key === 'ArrowDown' && rows.length) {
    e.preventDefault();
    window._bzrAcActiveIdx = Math.min(rows.length - 1, (window._bzrAcActiveIdx ?? -1) + 1);
    rows.forEach((r, idx) => { r.style.background = idx === window._bzrAcActiveIdx ? '#f3efe9' : ''; });
    rows[window._bzrAcActiveIdx]?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'ArrowUp' && rows.length) {
    e.preventDefault();
    window._bzrAcActiveIdx = Math.max(-1, (window._bzrAcActiveIdx ?? 0) - 1);
    rows.forEach((r, idx) => { r.style.background = idx === window._bzrAcActiveIdx ? '#f3efe9' : ''; });
  } else if (e.key === 'Enter') {
    if (rows.length && typeof window._bzrAcActiveIdx === 'number' && window._bzrAcActiveIdx >= 0 && rows[window._bzrAcActiveIdx]) {
      e.preventDefault();
      rows[window._bzrAcActiveIdx].click();
    } else {
      bzrCloseSearchAutocomplete();
      doSearch();
    }
  } else if (e.key === 'Escape') {
    bzrCloseSearchAutocomplete();
  }
}
function bzrOnSearchInput() {
  const q = (document.getElementById('searchInput')?.value || '').trim();
  _bzrRenderAutocompleteDropdown(q, null);
  clearTimeout(_bzrAcTimer);
  if (q.length < 2) return;
  const scope = document.getElementById('bzrSearchScope')?.value || '';
  const seq = ++_bzrAcSeq;
  _bzrAcTimer = setTimeout(async () => {
    try {
      const catQ = scope ? ('&cat=' + encodeURIComponent(scope)) : '';
      const reqs = [
        fetch('/api/adapters/seasonal-tech?q=' + encodeURIComponent(q) + catQ + '&limit=5').then(r => r.ok ? r.json() : null).catch(() => null),
        fetch('/api/adapters/printful?q=' + encodeURIComponent(q) + catQ + '&limit=3').then(r => r.ok ? r.json() : null).catch(() => null),
        (!scope || scope === 'pantry')
          ? fetch('/api/adapters/global-roots?q=' + encodeURIComponent(q) + '&limit=2').then(r => r.ok ? r.json() : null).catch(() => null)
          : Promise.resolve(null),
        (!scope || scope === 'vitalroot')
          ? fetch('/api/adapters/vital-root?q=' + encodeURIComponent(q) + '&limit=2').then(r => r.ok ? r.json() : null).catch(() => null)
          : Promise.resolve(null)
      ];
      const results = await Promise.all(reqs);
      if (seq !== _bzrAcSeq) return;
      const merged = [];
      results.forEach(d => {
        if (d && Array.isArray(d.products)) merged.push(...d.products);
      });
      const dd = document.getElementById('bzrSearchDropdown');
      if (seq === _bzrAcSeq && dd && dd.classList.contains('open')) {
        _bzrRenderAutocompleteDropdown(q, merged);
      }
    } catch (_) {}
  }, 200);
}

function _bzrClientMatchScore(p, rawQ) {
  if (!p || !rawQ) return 0;
  if (typeof p._searchScore === 'number' && p._searchScore > 0) return p._searchScore;
  const q = String(rawQ || '').trim().toLowerCase();
  if (!q) return 1;
  const stop = new Set(['the', 'a', 'an', 'for', 'with', 'and', 'or', 'of', 'in', 'to', 'on', 'by']);
  const stem = (w) => {
    if (!w || w.length <= 2) return w;
    if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
    if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) return w.slice(0, -1);
    return w;
  };
  const rawToks = q.replace(/[^a-z0-9.\s-]+/g, ' ').split(/\s+/).filter(Boolean);
  const toks = (rawToks.filter(t => !stop.has(t)).length ? rawToks.filter(t => !stop.has(t)) : rawToks).map(stem);
  const name = String(p.name || p.title || '').toLowerCase();
  const hay = `${name} ${p.category || ''} ${p.subcat || ''} ${p.brand || ''} ${p.sku || ''} ${p.description || ''}`.toLowerCase();
  let s = 0;
  if (name.includes(q)) s += 120;
  let hits = 0;
  toks.forEach(t => {
    if (name.includes(t)) { s += 30; hits++; }
    else if (hay.includes(t)) { s += 14; hits++; }
  });
  if (hits === toks.length && toks.length > 0) s += 55;
  return hits >= Math.ceil(toks.length * 0.6) ? s : 0;
}

function bzrQuickSearch(term) {
  const inp = document.getElementById('searchInput');
  const sc = document.getElementById('bzrSearchScope');
  if (inp) inp.value = term;
  if (sc) sc.value = '';
  doSearch();
}

function bzrSetSearchCatPill(cat) {
  window._bzrSearchCatPill = cat || '';
  currentPage = 0;
  loadProducts();
}

function bzrSetSearchPriceFilter(bucket) {
  window._bzrSearchPriceFilter = bucket || '';
  currentPage = 0;
  loadProducts();
}

function _bzrRenderSearchResultsBar(q, scope, baseMatches, filteredCount, pageLen) {
  const bar = document.getElementById('bzrSearchResultsBar');
  if (!bar) return;
  const catCounts = new Map();
  baseMatches.forEach(p => {
    const c = p.cat || 'general';
    catCounts.set(c, (catCounts.get(c) || 0) + 1);
  });
  const activeCat = window._bzrSearchCatPill || '';
  const activePr = window._bzrSearchPriceFilter || '';
  const startIdx = filteredCount ? (currentPage * PAGE_SIZE + 1) : 0;
  const endIdx = Math.min(filteredCount, currentPage * PAGE_SIZE + pageLen);

  const catPills = `<button type="button" class="bzr-search-chip${!activeCat ? ' active' : ''}" onclick="bzrSetSearchCatPill('')">All (${baseMatches.length})</button>`
    + Array.from(catCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c, cnt]) => {
      const lbl = typeof _catLabel === 'function' ? _catLabel(c) : c;
      return `<button type="button" class="bzr-search-chip${activeCat === c ? ' active' : ''}" onclick="bzrSetSearchCatPill('${String(c).replace(/'/g, "\\'")}')">${_bzrEscapeHtml(lbl)} (${cnt})</button>`;
    }).join('');

  const priceChips = [
    ['', 'All Prices'],
    ['under25', 'Under $25'],
    ['25to50', '$25–$50'],
    ['50to100', '$50–$100'],
    ['over100', '$100+'],
    ['sale', 'On Sale']
  ].map(([k, lbl]) => `<button type="button" class="bzr-search-chip${activePr === k ? ' active' : ''}" onclick="bzrSetSearchPriceFilter('${k}')">${lbl}</button>`).join('');

  bar.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
      <div style="font-size:13.5px;color:#1c1917;font-weight:700">
        ${filteredCount
          ? `Showing ${startIdx}–${endIdx} of ${filteredCount} results for <span style="color:#b85c38">&ldquo;${_bzrEscapeHtml(q)}&rdquo;</span>${scope ? ` in <strong>${_bzrEscapeHtml(typeof _catLabel === 'function' ? _catLabel(scope) : scope)}</strong>` : ''}`
          : `No direct matches for <span style="color:#b85c38">&ldquo;${_bzrEscapeHtml(q)}&rdquo;</span>`}
      </div>
      <button type="button" onclick="bbClearFilters()" style="background:#f3efe9;border:1px solid rgba(28,25,23,.14);color:#1c1917;border-radius:8px;padding:5px 11px;font-size:11.5px;font-weight:700;cursor:pointer">Clear Search ✕</button>
    </div>
    ${baseMatches.length ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span style="font-size:11px;font-weight:700;color:#6b655e;margin-right:2px">Departments:</span>${catPills}</div>` : ''}
    ${baseMatches.length ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span style="font-size:11px;font-weight:700;color:#6b655e;margin-right:2px">Quick Filter:</span>${priceChips}</div>` : ''}
  `;
  bar.style.display = 'flex';
}

async function _bzrRunUnifiedSearch(rawQ, scope) {
  const q = String(rawQ || '').trim();
  const sc = String(scope || '').trim();
  if (q.length >= 2 && typeof window.pintrk === 'function') {
    try {
      if (typeof window._bzrSyncPinterestMatch === 'function') window._bzrSyncPinterestMatch();
      window.pintrk('track', 'search', {
        event_id: typeof window._bzrPinterestEventId === 'function' ? window._bzrPinterestEventId('srch', q) : undefined,
        search_query: q
      });
    } catch (_) {}
  }
  const cacheKey = q.toLowerCase() + '::' + sc;
  let allMatches;

  if (window._bzrUnifiedSearchCache && window._bzrUnifiedSearchCache.key === cacheKey) {
    allMatches = window._bzrUnifiedSearchCache.items;
  } else {
    renderSkeletons();
    const qEnc = encodeURIComponent(q);
    const stSupported = !sc || ['holiday', 'tech', 'threads', 'home', 'beauty', 'arena', 'garage', 'vault', 'deals'].includes(sc);
    const pfSupported = !sc || ['tech', 'threads', 'home', 'icebox', 'beauty', 'arena', 'garage', 'vault', 'deals'].includes(sc);
    const grSupported = !sc || sc === 'pantry';
    const vrSupported = !sc || sc === 'vitalroot';
    const orgSupported = !sc || sc === 'organic' || sc === 'pantry' || sc === 'vitalroot';
    const bkSupported = !sc || sc === 'books';
    const catParam = sc ? ('&cat=' + encodeURIComponent(sc)) : '';

    const fetches = await Promise.allSettled([
      stSupported ? fetch('/api/adapters/seasonal-tech?q=' + qEnc + catParam + '&limit=48').then(r => r.ok ? r.json() : null) : Promise.resolve(null),
      pfSupported ? fetch('/api/adapters/printful?q=' + qEnc + catParam + '&limit=36').then(r => r.ok ? r.json() : null) : Promise.resolve(null),
      grSupported ? fetch('/api/adapters/global-roots?q=' + qEnc + '&limit=24').then(r => r.ok ? r.json() : null) : Promise.resolve(null),
      vrSupported ? fetch('/api/adapters/vital-root?q=' + qEnc + '&limit=24').then(r => r.ok ? r.json() : null) : Promise.resolve(null),
      bkSupported ? fetch('/api/adapters/seasonal-tech?mode=ebooks&q=' + qEnc + '&limit=12').then(r => r.ok ? r.json() : null) : Promise.resolve(null),
      fetch('/api/business-market').then(r => r.ok ? r.json() : null),
      orgSupported ? fetch('/api/adapters/vital-root?mode=organic&q=' + qEnc + '&limit=40').then(r => r.ok ? r.json() : null) : Promise.resolve(null)
    ]);

    const rawCollected = [];
    const pushList = (arr) => { if (Array.isArray(arr)) arr.forEach(item => { if (item && item.id !== undefined) rawCollected.push(item); }); };

    pushList(fetches[6]?.status === 'fulfilled' ? fetches[6].value?.products : null);
    pushList(fetches[0].status === 'fulfilled' ? fetches[0].value?.products : null);
    pushList(fetches[1].status === 'fulfilled' ? fetches[1].value?.products : null);
    pushList(fetches[2].status === 'fulfilled' ? fetches[2].value?.products : null);
    pushList(fetches[3].status === 'fulfilled' ? fetches[3].value?.products : null);

    const ebookList = fetches[4].status === 'fulfilled' ? fetches[4].value?.products : null;
    if (Array.isArray(ebookList)) {
      ebookList.forEach(bk => {
        rawCollected.push({
          id: String(bk.id || ('ebook_' + (bk.key || bk.name || '').replace(/[^a-z0-9]/gi, '').slice(0, 14))),
          name: (bk.name || 'Digital Book') + (bk.author ? ' — ' + bk.author : ''),
          category: 'Digital eBooks',
          cat: 'books',
          price: '$0.00',
          numeric_price: 0,
          img: bk.img || '',
          badge: 'new',
          is_digital: true,
          description: bk.author ? ('Free Digital Classic / eBook by ' + bk.author) : 'Digital eBook on Bazaar Books',
          read_url: bk.read_url || ''
        });
      });
    }

    const bizData = fetches[5].status === 'fulfilled' ? fetches[5].value : null;
    if (bizData && Array.isArray(bizData.sellerListings)) {
      bizData.sellerListings.forEach(sl => {
        const mapped = {
          id: String(sl.id || ''),
          name: sl.title || 'Bazaar Seller Item',
          category: sl.category || 'Marketplace',
          cat: sc || 'tech',
          price: '$' + (Number(sl.priceUsd || 29.99)).toFixed(2),
          numeric_price: Number(sl.priceUsd || 29.99),
          old_price: sl.origUsd && sl.origUsd > sl.priceUsd ? ('$' + Number(sl.origUsd).toFixed(2)) : '',
          img: sl.imageUrl || '',
          brand: sl.brand || 'Bazaar Seller',
          description: sl.specs || '',
          badge: 'new'
        };
        if (_bzrClientMatchScore(mapped, q) > 0) rawCollected.push(mapped);
      });
    }

    const localExtra = [
      ...(Array.isArray(window._bzrUserListings) ? window._bzrUserListings : []),
      ...(typeof getRealCatalogPool === 'function' ? getRealCatalogPool() : []),
      ...(typeof DEMO_PRODUCTS !== 'undefined' ? DEMO_PRODUCTS : []),
      ...(typeof _syncedSupplierProducts !== 'undefined' ? _syncedSupplierProducts : [])
    ].filter(p => p && (!sc || sc === 'deals' || p.cat === sc) && _bzrClientMatchScore(p, q) > 0);
    pushList(localExtra);

    const dedup = new Map();
    rawCollected.forEach(p => {
      const k = String(p.id);
      const scoredP = { ...p, _clientScore: _bzrClientMatchScore(p, q) };
      if (!dedup.has(k) || scoredP._clientScore > dedup.get(k)._clientScore) {
        dedup.set(k, scoredP);
      }
    });
    allMatches = Array.from(dedup.values()).sort((a, b) => (b._clientScore || 0) - (a._clientScore || 0));
    if (typeof _rememberRealProducts === 'function') _rememberRealProducts(allMatches);
    window._bzrUnifiedSearchCache = { key: cacheKey, items: allMatches };
  }

  let filtered = allMatches;
  if (window._bzrSearchCatPill) {
    filtered = filtered.filter(p => (p.cat || 'general') === window._bzrSearchCatPill);
  }
  const pfBucket = window._bzrSearchPriceFilter || '';
  if (pfBucket === 'under25') filtered = filtered.filter(p => _bbNumericPrice(p) < 25);
  else if (pfBucket === '25to50') filtered = filtered.filter(p => { const pr = _bbNumericPrice(p); return pr >= 25 && pr <= 50; });
  else if (pfBucket === '50to100') filtered = filtered.filter(p => { const pr = _bbNumericPrice(p); return pr > 50 && pr <= 100; });
  else if (pfBucket === 'over100') filtered = filtered.filter(p => _bbNumericPrice(p) > 100);
  else if (pfBucket === 'sale') filtered = filtered.filter(p => Boolean(p.old_price || p.badge === 'deal' || (p.discount_pct || 0) > 0));

  filtered = _bbApplyFilters(filtered);

  const sMode = String(currentSort || '').toLowerCase();
  if (sMode === 'price-asc' || sMode === 'price:asc') filtered = [...filtered].sort((a, b) => _bbNumericPrice(a) - _bbNumericPrice(b));
  else if (sMode === 'price-desc' || sMode === 'price:desc') filtered = [...filtered].sort((a, b) => _bbNumericPrice(b) - _bbNumericPrice(a));
  else if (sMode === 'name-asc' || sMode === 'name:asc') filtered = [...filtered].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  else if (sMode === 'discount' || sMode === 'discount:desc') filtered = [...filtered].sort((a, b) => (b.discount_pct || 0) - (a.discount_pct || 0));

  const totalFound = filtered.length;
  const pageItems = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  window._bzrApiProducts = pageItems;
  window._bzrRealTotal = totalFound;

  _bzrRenderSearchResultsBar(q, sc, allMatches, totalFound, pageItems.length);
  renderProducts(pageItems);

  if (!pageItems.length) {
    const grid = document.getElementById('productsGrid');
    if (grid) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:42px 20px">
        <div class="empty-state-icon">🔎</div>
        <h3>No products matched &ldquo;${_bzrEscapeHtml(q)}&rdquo;</h3>
        <p style="max-width:520px;margin:0 auto 14px">Try a shorter product keyword or jump directly into one of Bazaar&apos;s popular searches below:</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:16px">
          ${_BZR_TRENDING_SEARCHES.map(t => `<button type="button" onclick="bzrQuickSearch('${t.replace(/'/g, "\\'")}')" style="background:#f3efe9;border:1px solid rgba(28,25,23,.14);color:#1c1917;border-radius:999px;padding:6px 13px;font-size:12px;font-weight:700;cursor:pointer">${_bzrEscapeHtml(t)}</button>`).join('')}
        </div>
        <button type="button" onclick="bbClearFilters()" style="background:#1c1917;color:#fff;border:none;border-radius:9px;padding:9px 18px;font-size:13px;font-weight:600;cursor:pointer">Browse All Departments</button>
      </div>`;
    }
  }

  _bbUpdateHeaderMeta(totalFound);
  updateStats(totalFound);
  renderPagination();
}

document.addEventListener('click', (e) => {
  const wrap = document.querySelector('.bb-search-wrap');
  if (wrap && !wrap.contains(e.target)) bzrCloseSearchAutocomplete();
});

_bzrSyncWatchlistUI();
bzrRenderRecentlyViewed();

try {
  const urlQ = (new URLSearchParams(window.location.search).get('q') || '').trim();
  if (urlQ) {
    const si = document.getElementById('searchInput');
    if (si) si.value = urlQ;
    setTimeout(() => { doSearch(); }, 80);
  }
} catch (_) {}

// 13. Step 3: Verified Customer Reviews, Product Q&A & Self-Serve Order Lookup / Returns
window._bzrPdpSelectedStars = 5;
window._bzrPdpLoadedReviews = [];
window._bzrPdpLoadedQa = [];
window._bzrActiveReturnOrder = '';
window._bzrLastLookupOrders = [];

function _bzrSaveLocalOrder(ord) {
  if (!ord || !ord.orderNumber) return;
  try {
    const prev = JSON.parse(localStorage.getItem('bzrRecentOrders') || '[]') || [];
    const next = [{ ...ord, status: ord.status || 'received', createdAt: ord.createdAt || new Date().toISOString() }, ...prev.filter(x => x.orderNumber !== ord.orderNumber)].slice(0, 20);
    localStorage.setItem('bzrRecentOrders', JSON.stringify(next));
  } catch (_) {}
}

function bzrOpenMyOrdersShortcut() {
  openMyBazaar();
  const tabBtn = document.querySelector('.mb-rtab[data-rt="orders"]');
  if (tabBtn && typeof _mbSwitchRole === 'function') _mbSwitchRole('orders', tabBtn);
}

function bzrSwitchPdpCommunityTab(tab) {
  const isRev = tab === 'reviews';
  const rTab = document.getElementById('bzrPdpReviewsTab');
  const qTab = document.getElementById('bzrPdpQaTab');
  const rBtn = document.getElementById('bzrPdpTabRevBtn');
  const qBtn = document.getElementById('bzrPdpTabQaBtn');
  if (rTab) rTab.style.display = isRev ? 'block' : 'none';
  if (qTab) qTab.style.display = isRev ? 'none' : 'block';
  if (rBtn) { rBtn.style.background = isRev ? '#1c1917' : '#faf8f5'; rBtn.style.color = isRev ? '#fff' : '#1c1917'; }
  if (qBtn) { qBtn.style.background = isRev ? '#faf8f5' : '#1c1917'; qBtn.style.color = isRev ? '#1c1917' : '#fff'; }
}

function bzrPickReviewStar(stars) {
  window._bzrPdpSelectedStars = Math.max(1, Math.min(5, Number(stars) || 5));
  document.querySelectorAll('#bzrRevStarPicker button[data-star]').forEach(btn => {
    const v = Number(btn.getAttribute('data-star'));
    btn.style.color = v <= window._bzrPdpSelectedStars ? '#f59e0b' : '#d6d3d1';
  });
}

function _bzrRenderRevSummary(prod, reviews, summary) {
  const el = document.getElementById('bzrPdpRevSummary');
  if (!el) return;
  const fallbackMeta = typeof _bbRatingFor === 'function' ? _bbRatingFor(prod.id) : { score: '4.7', reviews: 28 };
  const hasReal = reviews.length > 0;
  const avg = hasReal ? Number(summary?.average || 5).toFixed(1) : String(fallbackMeta.score);
  const totalCount = hasReal ? Number(summary?.count || reviews.length) : 0;
  const hist = summary?.histogram || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  const barsHtml = [5, 4, 3, 2, 1].map(star => {
    const cnt = hasReal ? (hist[star] || 0) : (star === 5 ? 68 : star === 4 ? 22 : star === 3 ? 7 : star === 2 ? 2 : 1);
    const pct = hasReal ? (totalCount ? Math.round((cnt / totalCount) * 100) : 0) : cnt;
    return `<div style="display:flex;align-items:center;gap:6px;font-size:11px;color:#57534e">
      <span style="width:26px;font-weight:700">${star}★</span>
      <div style="flex:1;height:7px;background:#e7e5e4;border-radius:999px;overflow:hidden"><div style="width:${pct}%;height:100%;background:#f59e0b;border-radius:999px"></div></div>
      <span style="width:30px;text-align:right">${pct}%</span>
    </div>`;
  }).join('');

  el.innerHTML = `<div style="display:grid;grid-template-columns:110px 1fr;gap:14px;align-items:center">
    <div style="text-align:center;border-right:1px solid rgba(28,25,23,.09);padding-right:10px">
      <div style="font-family:var(--serif);font-size:30px;font-weight:800;color:#1c1917;line-height:1">${_bzrEscapeHtml(avg)}</div>
      <div style="color:#f59e0b;font-size:13px;letter-spacing:1px;margin:4px 0">★★★★★</div>
      <div style="font-size:11px;color:#6b655e">${hasReal ? `${totalCount} verified review${totalCount === 1 ? '' : 's'}` : `${fallbackMeta.reviews} catalog ratings · Be first to post`}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:4px">${barsHtml}</div>
  </div>`;
}

function _bzrRenderRevList(reviews) {
  const listEl = document.getElementById('bzrPdpRevList');
  if (!listEl) return;
  if (!reviews.length) {
    listEl.innerHTML = `<div style="font-size:12px;color:#6b655e;padding:8px 0">No written reviews yet for this item. Click <strong>✍️ Write a Review</strong> above to share the first review!</div>`;
    return;
  }
  listEl.innerHTML = reviews.map(r => {
    const stars = '★'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 5))) + '☆'.repeat(Math.max(0, 5 - (Number(r.rating) || 5)));
    const dt = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recently';
    const rid = String(r.id || '').replace(/'/g, "\\'");
    return `<div style="background:#ffffff;border:1px solid rgba(28,25,23,.09);border-radius:10px;padding:11px 13px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px">
        <div style="font-size:12.5px;font-weight:800;color:#1c1917"><span style="color:#f59e0b;margin-right:6px">${stars}</span>${_bzrEscapeHtml(r.title || 'Customer Review')}</div>
        ${r.verifiedPurchase ? `<span style="background:#ecfdf5;border:1px solid rgba(63,107,84,.3);color:#2e523f;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px">✓ Verified Purchase</span>` : ''}
      </div>
      <div style="font-size:11px;color:#6b655e;margin-bottom:6px">By <strong>${_bzrEscapeHtml(r.authorName || 'Shopper')}</strong> · ${_bzrEscapeHtml(dt)}</div>
      <div style="font-size:12.5px;color:#44403c;line-height:1.5;margin-bottom:8px">${_bzrEscapeHtml(r.body || '')}</div>
      <button type="button" onclick="bzrVoteReviewHelpful('${rid}',this)" style="background:#faf8f5;border:1px solid rgba(28,25,23,.12);color:#57534e;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:600;cursor:pointer">👍 Helpful (${Number(r.helpfulCount || 0)})</button>
    </div>`;
  }).join('');
}

function _bzrRenderQaList(questions) {
  const el = document.getElementById('bzrPdpQaList');
  if (!el) return;
  if (!questions.length) {
    el.innerHTML = `<div style="font-size:12px;color:#6b655e;padding:8px 0">No questions yet. Ask about sizing, compatibility, care, or shipping above!</div>`;
    return;
  }
  el.innerHTML = questions.map(q => {
    const qid = String(q.id || '').replace(/'/g, "\\'");
    return `<div style="background:#ffffff;border:1px solid rgba(28,25,23,.09);border-radius:10px;padding:11px 13px">
      <div style="font-size:12.5px;font-weight:700;color:#1c1917;margin-bottom:4px">Q: ${_bzrEscapeHtml(q.question)}</div>
      <div style="font-size:11px;color:#6b655e;margin-bottom:7px">Asked by ${_bzrEscapeHtml(q.authorName || 'Shopper')} · ${q.createdAt ? new Date(q.createdAt).toLocaleDateString() : 'Recently'}</div>
      ${q.answer
        ? `<div style="background:#faf8f5;border-left:3px solid #3f6b54;padding:8px 10px;border-radius:6px;font-size:12px;color:#1c1917"><strong>A:</strong> ${_bzrEscapeHtml(q.answer)}<div style="font-size:10.5px;color:#6b655e;margin-top:3px">— ${_bzrEscapeHtml(q.answeredBy || 'Bazaar Seller')}</div></div>`
        : `<div style="display:flex;gap:6px;margin-top:4px"><input id="bzrQaAns_${_bzrEscapeHtml(q.id)}" placeholder="Write an answer..." style="flex:1;background:#faf8f5;border:1px solid rgba(28,25,23,.14);border-radius:7px;padding:6px 9px;font-size:11.5px;outline:none"/><button type="button" onclick="bzrSubmitQaAnswer('${qid}')" style="background:#3f6b54;color:#fff;border:none;border-radius:7px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">Answer</button></div>`}
    </div>`;
  }).join('');
}

async function bzrLoadPdpCommunity(prod) {
  if (!prod || !prod.id) return;
  bzrSwitchPdpCommunityTab('reviews');
  bzrPickReviewStar(5);
  try {
    const cu = typeof _bzrGetSignedInUser === 'function' ? _bzrGetSignedInUser() : null;
    const authEl = document.getElementById('bzrRevAuthor');
    if (authEl && !authEl.value.trim() && cu) authEl.value = cu.firstName || cu.username || cu.name || '';
  } catch (_) {}
  const pid = encodeURIComponent(String(prod.id));
  const [revRes, qaRes] = await Promise.all([
    fetch('/api/order-email?action=reviews&product_id=' + pid).then(r => r.ok ? r.json() : null).catch(() => null),
    fetch('/api/order-email?action=qa&product_id=' + pid).then(r => r.ok ? r.json() : null).catch(() => null)
  ]);
  const reviews = Array.isArray(revRes?.reviews) ? revRes.reviews : [];
  const questions = Array.isArray(qaRes?.questions) ? qaRes.questions : [];
  window._bzrPdpLoadedReviews = reviews;
  window._bzrPdpLoadedQa = questions;
  const rc = document.getElementById('bzrPdpRevCount'); if (rc) rc.textContent = String(reviews.length);
  const qc = document.getElementById('bzrPdpQaCount'); if (qc) qc.textContent = String(questions.length);
  _bzrRenderRevSummary(prod, reviews, revRes?.summary);
  _bzrRenderRevList(reviews);
  _bzrRenderQaList(questions);
}

async function bzrSubmitProductReview() {
  const prod = window._bzrActivePdpProd;
  if (!prod || !prod.id) return;
  const authorName = (document.getElementById('bzrRevAuthor')?.value || '').trim() || 'Bazaar Shopper';
  const title = (document.getElementById('bzrRevTitle')?.value || '').trim();
  const body = (document.getElementById('bzrRevBody')?.value || '').trim();
  if (!title && body.length < 4) {
    if (typeof showBzrToast === 'function') showBzrToast('Please enter a review headline or short review.', '#b9382c');
    return;
  }
  const btn = document.getElementById('bzrRevSubmitBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Posting…'; }
  try {
    const cu = typeof _bzrGetSignedInUser === 'function' ? _bzrGetSignedInUser() : null;
    const res = await fetch('/api/order-email', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_review',
        productId: String(prod.id),
        authorName,
        customerEmail: cu?.email || '',
        rating: window._bzrPdpSelectedStars || 5,
        title,
        body
      })
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok && d.ok) {
      if (document.getElementById('bzrRevTitle')) document.getElementById('bzrRevTitle').value = '';
      if (document.getElementById('bzrRevBody')) document.getElementById('bzrRevBody').value = '';
      if (document.getElementById('bzrPdpRevForm')) document.getElementById('bzrPdpRevForm').style.display = 'none';
      await bzrLoadPdpCommunity(prod);
      if (typeof showBzrToast === 'function') showBzrToast('★ Thank you! Your review is live.', '#3f6b54');
    } else {
      if (typeof showBzrToast === 'function') showBzrToast(d.error || 'Could not post review.', '#b9382c');
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Post Review'; }
  }
}

async function bzrVoteReviewHelpful(reviewId, btnEl) {
  if (!reviewId) return;
  if (btnEl) btnEl.disabled = true;
  try {
    const res = await fetch('/api/order-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'helpful_review', reviewId })
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok && d.ok && btnEl) {
      btnEl.textContent = `👍 Helpful (${Number(d.helpfulCount || 1)})`;
    }
  } catch (_) {}
}

async function bzrSubmitProductQuestion() {
  const prod = window._bzrActivePdpProd;
  const inp = document.getElementById('bzrQaInput');
  const q = (inp?.value || '').trim();
  if (!prod || !prod.id) return;
  if (q.length < 5) {
    if (typeof showBzrToast === 'function') showBzrToast('Please enter a full question.', '#b9382c');
    return;
  }
  const btn = document.getElementById('bzrQaSubmitBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Posting…'; }
  try {
    const cu = typeof _bzrGetSignedInUser === 'function' ? _bzrGetSignedInUser() : null;
    const res = await fetch('/api/order-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_question',
        productId: String(prod.id),
        authorName: cu?.firstName || cu?.username || cu?.name || 'Bazaar Shopper',
        question: q
      })
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok && d.ok && d.qa) {
      if (inp) inp.value = '';
      window._bzrPdpLoadedQa = [d.qa, ...(window._bzrPdpLoadedQa || [])];
      const qc = document.getElementById('bzrPdpQaCount'); if (qc) qc.textContent = String(window._bzrPdpLoadedQa.length);
      _bzrRenderQaList(window._bzrPdpLoadedQa);
      bzrSwitchPdpCommunityTab('qa');
      if (typeof showBzrToast === 'function') showBzrToast('💬 Question posted!', '#3f6b54');
    } else {
      if (typeof showBzrToast === 'function') showBzrToast(d.error || 'Could not post question.', '#b9382c');
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Ask Question'; }
  }
}

async function bzrSubmitQaAnswer(qaId) {
  const inp = document.getElementById('bzrQaAns_' + qaId);
  const answer = (inp?.value || '').trim();
  if (answer.length < 2) return;
  const cu = typeof _bzrGetSignedInUser === 'function' ? _bzrGetSignedInUser() : null;
  const answeredBy = (cu && (cu.role === 'admin' || cu.role === 'supplier')) ? 'Bazaar Seller' : (cu?.username || 'Bazaar Community');
  const res = await fetch('/api/order-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'answer_question', qaId, answer, answeredBy })
  });
  const d = await res.json().catch(() => ({}));
  if (res.ok && d.ok && d.qa) {
    window._bzrPdpLoadedQa = (window._bzrPdpLoadedQa || []).map(item => item.id === qaId ? d.qa : item);
    _bzrRenderQaList(window._bzrPdpLoadedQa);
    bzrSwitchPdpCommunityTab('qa');
    if (typeof showBzrToast === 'function') showBzrToast('✓ Answer posted!', '#3f6b54');
  }
}

function bzrInitOrdersTab() {
  try {
    const cu = typeof _bzrGetSignedInUser === 'function' ? _bzrGetSignedInUser() : null;
    const emEl = document.getElementById('mbLookupEmail');
    if (cu && cu.email && emEl && !emEl.value.trim()) emEl.value = cu.email;
    const localOrders = JSON.parse(localStorage.getItem('bzrRecentOrders') || '[]') || [];
    if ((emEl && emEl.value.trim()) || localOrders.length) {
      bzrLookupOrders(true);
    }
  } catch (_) {}
}

function _bzrRenderLookupOrders(orders) {
  const wrap = document.getElementById('mbOrderLookupResults');
  if (!wrap) return;
  window._bzrLastLookupOrders = orders || [];
  if (!orders || !orders.length) {
    wrap.innerHTML = `<div style="font-size:12px;color:#6b655e;text-align:center;padding:18px">No matching orders found yet. Double-check your Order # or checkout email address.</div>`;
    return;
  }
  wrap.innerHTML = orders.map(o => {
    const ord = String(o.orderNumber || '');
    const ordEsc = ord.replace(/'/g, "\\'");
    const itemsTxt = (Array.isArray(o.items) ? o.items : []).map(it => `${it.name || 'Item'} ×${it.qty || 1}`).join(', ') || 'Bazaar Order';
    const dt = o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'Recent';
    const rr = o.returnRequest;
    return `<div style="background:#ffffff;border:1px solid rgba(28,25,23,.10);border-radius:12px;padding:13px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
        <span style="font-size:12px;font-weight:800;color:#1c1917">${_bzrEscapeHtml(ord)}</span>
        <span style="background:${o.status === 'shipped' ? '#ecfdf5' : '#fef3c7'};color:${o.status === 'shipped' ? '#2e523f' : '#92400e'};font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;text-transform:uppercase">${_bzrEscapeHtml(o.status || 'received')}</span>
      </div>
      <div style="font-size:12px;font-weight:600;color:#44403c;margin-bottom:4px">${_bzrEscapeHtml(itemsTxt)}</div>
      <div style="font-size:11px;color:#6b655e;margin-bottom:8px">Placed ${_bzrEscapeHtml(dt)} · Paid <strong>$${Number(o.totalPaid || 0).toFixed(2)}</strong>${o.trackingNumber ? ` · Tracking: <strong>${_bzrEscapeHtml(o.trackingNumber)}</strong>` : ''}</div>
      ${rr
        ? `<div style="background:#ecfdf5;border:1px solid rgba(63,107,84,.3);border-radius:8px;padding:8px 10px;font-size:11.5px;color:#1e3a2f;font-weight:700">✓ Return Approved — ${_bzrEscapeHtml(rr.rmaNumber)} (${_bzrEscapeHtml(rr.resolution || 'refund')})</div>`
        : `<button type="button" onclick="bzrOpenReturnForm('${ordEsc}')" style="width:100%;background:#faf8f5;border:1px solid rgba(185,56,44,.28);color:#b9382c;border-radius:8px;padding:7px;font-size:11.5px;font-weight:700;cursor:pointer">↩️ Start a Return / Exchange</button>`}
    </div>`;
  }).join('');
}

async function bzrLookupOrders(silentIfEmpty) {
  const orderNumber = (document.getElementById('mbLookupOrderNum')?.value || '').trim();
  const email = (document.getElementById('mbLookupEmail')?.value || '').trim().toLowerCase();
  let localOrders = [];
  try {
    const allLocal = JSON.parse(localStorage.getItem('bzrRecentOrders') || '[]') || [];
    localOrders = allLocal.filter(o =>
      (!orderNumber && !email)
      || (orderNumber && String(o.orderNumber || '').toUpperCase() === orderNumber.toUpperCase())
      || (email && String(o.customerEmail || '').toLowerCase() === email)
    );
  } catch (_) {}

  if (!orderNumber && (!email || !email.includes('@'))) {
    if (localOrders.length) {
      _bzrRenderLookupOrders(localOrders);
      return;
    }
    if (!silentIfEmpty && typeof showBzrToast === 'function') {
      showBzrToast('Enter an order number or valid checkout email.', '#b85c38');
    }
    return;
  }

  const btn = document.getElementById('mbLookupBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Searching…'; }
  try {
    const qs = new URLSearchParams({ action: 'order_lookup' });
    if (orderNumber) qs.set('order_number', orderNumber);
    if (email) qs.set('email', email);
    const res = await fetch('/api/order-email?' + qs.toString());
    const d = await res.json().catch(() => ({}));
    const remoteOrders = Array.isArray(d.orders) ? d.orders : [];
    const mergedMap = new Map();
    remoteOrders.forEach(o => mergedMap.set(String(o.orderNumber).toUpperCase(), o));
    localOrders.forEach(o => {
      const k = String(o.orderNumber || '').toUpperCase();
      if (k && !mergedMap.has(k)) mergedMap.set(k, o);
    });
    _bzrRenderLookupOrders(Array.from(mergedMap.values()));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🔍 Find My Order'; }
  }
}

function bzrOpenReturnForm(orderNumber) {
  window._bzrActiveReturnOrder = String(orderNumber || '').trim();
  const lbl = document.getElementById('mbReturnOrderLabel');
  const wrap = document.getElementById('mbReturnFormWrap');
  if (lbl) lbl.textContent = window._bzrActiveReturnOrder;
  if (wrap) wrap.style.display = 'block';
}

async function bzrSubmitReturnRequest() {
  const orderNumber = window._bzrActiveReturnOrder;
  if (!orderNumber) return;
  const reason = document.getElementById('mbReturnReason')?.value || 'Changed mind';
  const resolution = document.getElementById('mbReturnResolution')?.value || 'refund';
  const notes = (document.getElementById('mbReturnNotes')?.value || '').trim();
  const email = (document.getElementById('mbLookupEmail')?.value || '').trim();
  const btn = document.getElementById('mbReturnSubmitBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Generating RMA…'; }
  try {
    const res = await fetch('/api/order-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request_return', orderNumber, customerEmail: email, reason, resolution, notes })
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok && d.ok && d.returnRequest) {
      const wrap = document.getElementById('mbReturnFormWrap');
      if (wrap) wrap.style.display = 'none';
      try {
        const local = JSON.parse(localStorage.getItem('bzrRecentOrders') || '[]') || [];
        const updatedLocal = local.map(o => String(o.orderNumber).toUpperCase() === orderNumber.toUpperCase() ? { ...o, returnRequest: d.returnRequest } : o);
        localStorage.setItem('bzrRecentOrders', JSON.stringify(updatedLocal));
      } catch (_) {}
      window._bzrLastLookupOrders = (window._bzrLastLookupOrders || []).map(o =>
        String(o.orderNumber).toUpperCase() === orderNumber.toUpperCase() ? { ...o, returnRequest: d.returnRequest } : o
      );
      _bzrRenderLookupOrders(window._bzrLastLookupOrders);
      if (typeof showBzrToast === 'function') showBzrToast('✓ Return Approved! RMA #' + d.returnRequest.rmaNumber, '#3f6b54');
    } else {
      if (typeof showBzrToast === 'function') showBzrToast(d.error || 'Could not submit return request.', '#b9382c');
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Submit Return & Generate RMA'; }
  }
}

// 14. Step 4: Condition Badges, Best Offer & Price-Drop Alerts
function _bzrGetCondition(prod) {
  const raw = String((prod && prod.condition) || '').toLowerCase();
  const text = `${raw} ${(prod && prod.name) || ''} ${(prod && prod.category) || ''}`.toLowerCase();
  if (raw === 'refurbished' || /\b(refurb|refurbished|renewed|reconditioned)\b/.test(text)) {
    return { key: 'refurbished', label: 'Certified Refurbished', bg: '#eff6ff', color: '#1e40af', border: 'rgba(37,99,235,.25)' };
  }
  if (raw === 'open_box' || /\b(open box|open-box|demo|display)\b/.test(text)) {
    return { key: 'open_box', label: 'Open Box', bg: '#fffbeb', color: '#92400e', border: 'rgba(180,83,9,.28)' };
  }
  if (raw === 'preowned' || /\b(pre-owned|used|vintage)\b/.test(text)) {
    return { key: 'preowned', label: 'Pre-Owned · Verified', bg: '#faf5ff', color: '#6b21a8', border: 'rgba(147,51,234,.25)' };
  }
  return { key: 'new', label: 'Brand New', bg: '#f3efe9', color: '#44403c', border: 'rgba(28,25,23,.12)' };
}

function _bzrGetPriceAlerts() {
  try { return JSON.parse(localStorage.getItem('bzrPriceAlerts') || '[]') || []; } catch (_) { return []; }
}
function _bzrSavePriceAlerts(arr) {
  try { localStorage.setItem('bzrPriceAlerts', JSON.stringify(arr || [])); } catch (_) {}
}
function bzrRemovePriceAlert(productId) {
  const pid = String(productId || '');
  _bzrSavePriceAlerts(_bzrGetPriceAlerts().filter(a => String(a.productId) !== pid));
  if (document.getElementById('bzrWatchlistModal')?.classList.contains('open')) {
    bzrRenderWatchlistModal();
  }
  if (window._bzrActivePdpProd && String(window._bzrActivePdpProd.id) === pid) {
    bzrInitPdpStep4(window._bzrActivePdpProd);
  }
}

function bzrInitPdpStep4(prod) {
  if (!prod) return;
  const cond = _bzrGetCondition(prod);
  const cBadge = document.getElementById('bzrPdpConditionBadge');
  if (cBadge) {
    cBadge.textContent = cond.label;
    cBadge.style.background = cond.bg;
    cBadge.style.color = cond.color;
    cBadge.style.borderColor = cond.border;
  }

  const price = _bbNumericPrice(prod);
  const isFreeOrDigital = price < 15 || Boolean(prod.is_digital);
  const offerBtn = document.getElementById('bzrPdpOfferBtn');
  const offerBox = document.getElementById('bzrPdpOfferBox');
  const alertBtn = document.getElementById('bzrPdpAlertBtn');
  const alertBox = document.getElementById('bzrPdpAlertBox');
  const offerRes = document.getElementById('bzrOfferResult');
  if (offerBox) offerBox.style.display = 'none';
  if (alertBox) alertBox.style.display = 'none';
  if (offerRes) offerRes.innerHTML = '';
  if (offerBtn) offerBtn.style.display = isFreeOrDigital ? 'none' : '';

  if (!isFreeOrDigital) {
    const chips = [5, 10, 15].map(pct => {
      const val = (price * (1 - pct / 100)).toFixed(2);
      return `<button type="button" onclick="var i=document.getElementById('bzrOfferPrice');if(i)i.value='${val}';" style="background:#ffffff;border:1px solid rgba(180,83,9,.28);color:#78350f;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:700;cursor:pointer">-${pct}% ($${val})</button>`;
    }).join('');
    const qWrap = document.getElementById('bzrOfferQuickChips');
    if (qWrap) qWrap.innerHTML = chips;
    const oInp = document.getElementById('bzrOfferPrice');
    if (oInp) oInp.value = (price * 0.90).toFixed(2);
  }

  const tInp = document.getElementById('bzrAlertTargetPrice');
  if (tInp) tInp.value = Math.max(1, price * 0.85).toFixed(2);
  const eInp = document.getElementById('bzrAlertEmail');
  try {
    const cu = typeof _bzrGetSignedInUser === 'function' ? _bzrGetSignedInUser() : null;
    if (eInp && cu?.email && !eInp.value.trim()) eInp.value = cu.email;
  } catch (_) {}

  const existingAlert = _bzrGetPriceAlerts().find(a => String(a.productId) === String(prod.id));
  if (alertBtn) {
    alertBtn.style.display = price <= 0 ? 'none' : '';
    alertBtn.textContent = existingAlert
      ? `🔔 Alert Set ($${Number(existingAlert.targetPrice).toFixed(2)})`
      : '🔔 Price-Drop Alert';
    alertBtn.style.background = existingAlert ? '#dbeafe' : '#eff6ff';
  }
}

function bzrCheckoutAcceptedOffer(acceptedUsd) {
  const prod = window._bzrActivePdpProd;
  if (!prod || !prod.id) return;
  const p = Number(acceptedUsd);
  if (!Number.isFinite(p) || p <= 0) return;
  closePdp();
  if (typeof bzrStripeBuyNowItem === 'function') {
    bzrStripeBuyNowItem({
      ...prod,
      name: `${prod.name} (Accepted Offer)`,
      price: '$' + p.toFixed(2),
      numeric_price: p
    });
  }
}

async function bzrSubmitOffer() {
  const prod = window._bzrActivePdpProd;
  if (!prod || !prod.id) return;
  const listPrice = _bbNumericPrice(prod);
  const offerPrice = parseFloat(document.getElementById('bzrOfferPrice')?.value || '0');
  const note = (document.getElementById('bzrOfferNote')?.value || '').trim();
  const resWrap = document.getElementById('bzrOfferResult');
  if (!Number.isFinite(offerPrice) || offerPrice <= 0) {
    if (typeof showBzrToast === 'function') showBzrToast('Enter a valid offer amount.', '#b9382c');
    return;
  }
  const btn = document.getElementById('bzrOfferSubmitBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
  try {
    const cu = typeof _bzrGetSignedInUser === 'function' ? _bzrGetSignedInUser() : null;
    const res = await fetch('/api/order-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'make_offer',
        productId: String(prod.id),
        productName: prod.name,
        buyerName: cu?.firstName || cu?.username || cu?.name || 'Bazaar Shopper',
        buyerEmail: cu?.email || '',
        listPrice,
        offerPrice,
        note
      })
    });
    const d = await res.json().catch(() => ({}));
    const off = d.offer;
    if (res.ok && d.ok && off && resWrap) {
      if (off.status === 'accepted') {
        resWrap.innerHTML = `<div style="background:#ecfdf5;border:1px solid rgba(63,107,84,.35);border-radius:9px;padding:10px;font-size:12px;color:#1e3a2f">
          <div style="font-weight:800;margin-bottom:6px">✓ ${_bzrEscapeHtml(off.message)}</div>
          <button type="button" onclick="bzrCheckoutAcceptedOffer(${Number(off.offerPrice).toFixed(2)})" style="width:100%;background:#3f6b54;color:#fff;border:none;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer">🎉 Buy Now at Accepted Offer ($${Number(off.offerPrice).toFixed(2)}) →</button>
        </div>`;
      } else if (off.status === 'countered') {
        resWrap.innerHTML = `<div style="background:#fef3c7;border:1px solid rgba(180,83,9,.35);border-radius:9px;padding:10px;font-size:12px;color:#78350f">
          <div style="font-weight:800;margin-bottom:6px">💬 ${_bzrEscapeHtml(off.message)}</div>
          <button type="button" onclick="bzrCheckoutAcceptedOffer(${Number(off.counterPrice).toFixed(2)})" style="width:100%;background:#1c1917;color:#fff;border:none;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer">✓ Accept Counter ($${Number(off.counterPrice).toFixed(2)}) &amp; Buy Now →</button>
        </div>`;
      } else {
        resWrap.innerHTML = `<div style="background:#fef2f2;border:1px solid rgba(185,56,44,.28);border-radius:9px;padding:9px;font-size:12px;color:#7f1d1d">${_bzrEscapeHtml(off.message)}</div>`;
      }
    } else if (resWrap) {
      resWrap.innerHTML = `<div style="font-size:12px;color:#b9382c">${_bzrEscapeHtml(d.error || 'Could not submit offer.')}</div>`;
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Submit Offer'; }
  }
}

async function bzrSubmitPriceAlert() {
  const prod = window._bzrActivePdpProd;
  if (!prod || !prod.id) return;
  const currentPrice = _bbNumericPrice(prod);
  const targetPrice = parseFloat(document.getElementById('bzrAlertTargetPrice')?.value || '0');
  const email = (document.getElementById('bzrAlertEmail')?.value || '').trim();
  if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
    if (typeof showBzrToast === 'function') showBzrToast('Enter a valid target price.', '#b9382c');
    return;
  }
  const btn = document.getElementById('bzrAlertSubmitBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Saving Alert…'; }
  try {
    const res = await fetch('/api/order-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'set_price_alert',
        productId: String(prod.id),
        productName: prod.name,
        currentPrice,
        targetPrice,
        email
      })
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok && d.ok && d.alert) {
      const next = [d.alert, ..._bzrGetPriceAlerts().filter(a => String(a.productId) !== String(prod.id))].slice(0, 30);
      _bzrSavePriceAlerts(next);
      bzrInitPdpStep4(prod);
      if (typeof showBzrToast === 'function') showBzrToast(`🔔 Alert active! We'll track $${Number(targetPrice).toFixed(2)} for you.`, '#1e40af');
    } else {
      if (typeof showBzrToast === 'function') showBzrToast(d.error || 'Could not save price alert.', '#b9382c');
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🔔 Activate Price-Drop Alert'; }
  }
}

// ── 15. Step 5: Auto-Deliver & Save Subscriptions + Bazaar Gift Cards ───────────
const _BZR_SUB_INTERVAL_LABELS = {
  biweekly: 'Every 2 Weeks',
  monthly: 'Every Month',
  bimonthly: 'Every 2 Months',
  quarterly: 'Every 3 Months'
};

function bzrInitPdpStep5(prod) {
  if (!prod) return;
  const price = Math.max(0.5, _bbNumericPrice(prod) || 0);
  const subPrice = Number(Math.max(0.5, price * 0.90).toFixed(2));
  const oneEl = document.getElementById('bzrPdpOneTimePrice');
  const subEl = document.getElementById('bzrPdpSubPrice');
  if (oneEl) oneEl.textContent = '$' + price.toFixed(2);
  if (subEl) subEl.textContent = '$' + subPrice.toFixed(2) + ' (-10%)';
  bzrSelectPdpPurchaseMode(false);
}

function bzrSelectPdpPurchaseMode(isSub) {
  const toggle = document.getElementById('bzrPdpSubToggle');
  if (toggle) toggle.checked = Boolean(isSub);
  const oneOpt = document.getElementById('bzrPdpOneTimeOpt');
  const subOpt = document.getElementById('bzrPdpSubOpt');
  const controls = document.getElementById('bzrPdpSubControls');
  if (oneOpt) oneOpt.style.border = isSub ? '1px solid rgba(28,25,23,.15)' : '2px solid #1c1917';
  if (subOpt) subOpt.style.border = isSub ? '2px solid #15803d' : '1px solid rgba(28,25,23,.15)';
  if (controls) controls.style.display = isSub ? 'flex' : 'none';
}

function bzrStartPdpSubscription() {
  const prod = window._bzrActivePdpProd;
  if (!prod || !prod.id) return;
  if (typeof _bzrRequireAuthForPurchase === 'function' && !_bzrRequireAuthForPurchase(() => bzrStartPdpSubscription(), prod.name || 'Auto-Deliver', { strictAuth: true })) {
    return;
  }
  const intervalKey = document.getElementById('bzrPdpSubInterval')?.value || 'monthly';
  const intervalLabel = _BZR_SUB_INTERVAL_LABELS[intervalKey] || 'Every Month';
  const qty = Math.max(1, Number(window._pdpQty || 1) || 1);
  const listPrice = Math.max(0.5, _bbNumericPrice(prod) || 1);
  const subUnit = Number(Math.max(0.5, listPrice * 0.90).toFixed(2));
  const opts = [window._pdpSelectedColor, window._pdpSelectedSize].filter(Boolean).join(' · ');
  const displayName = opts ? `${prod.name} (${opts})` : prod.name;
  const safeImg = typeof prod.img === 'string' ? prod.img : (typeof prod.image === 'string' ? prod.image : '');
  window._bzrCartBeforeBuyNow = bzrCart;
  bzrCart = [{
    id: prod.id,
    name: `${displayName} · Auto-Deliver (${intervalLabel})`,
    price: '$' + subUnit.toFixed(2),
    listPrice,
    numeric_price: subUnit,
    img: safeImg,
    qty,
    cat: prod.cat || '',
    subscribe: true,
    intervalKey,
    intervalLabel
  }];
  closePdp();
  openCheckout();
}

function ckRemoveGiftCard() {
  window._ckGiftCardCode = '';
  window._ckGiftCardUsd = 0;
  try { localStorage.removeItem('bzrActiveGiftCard'); } catch (_) {}
  const inp = document.getElementById('ckGiftCardInput');
  if (inp) inp.value = '';
  const st = document.getElementById('ckGiftCardStatus');
  if (st) st.style.display = 'none';
  _ckRecalcTotals();
}

async function ckApplyGiftCard(silent, explicitCode) {
  const inp = document.getElementById('ckGiftCardInput');
  const raw = String(explicitCode !== undefined ? explicitCode : (inp ? inp.value : '')).trim().toUpperCase();
  const st = document.getElementById('ckGiftCardStatus');
  if (!raw) {
    if (!silent && st) { st.textContent = 'Enter a Bazaar Gift Card code first.'; st.style.color = '#b9382c'; st.style.display = 'block'; }
    return;
  }
  const netSub = Math.max(0, Number(window._ckSubtotal || 0) - Number(window._ckDiscountUsd || 0));
  try {
    const r = await fetch('/api/stripe-checkout?action=validate_gift_card&code=' + encodeURIComponent(raw) + '&subtotal=' + encodeURIComponent(netSub.toFixed(2)));
    const d = await r.json().catch(() => ({}));
    if (d && d.valid) {
      window._ckGiftCardCode = d.code;
      window._ckGiftCardUsd = Number(d.applicableUsd || 0);
      try { localStorage.setItem('bzrActiveGiftCard', d.code); } catch (_) {}
      if (st) {
        st.textContent = `✓ Applied ${d.code} · Balance $${Number(d.balance || 0).toFixed(2)} (-$${window._ckGiftCardUsd.toFixed(2)} on this order)`;
        st.style.color = '#0f766e';
        st.style.fontWeight = '700';
        st.style.display = 'block';
      }
      _ckRecalcTotals();
    } else {
      window._ckGiftCardCode = '';
      window._ckGiftCardUsd = 0;
      if (st) {
        st.textContent = (d && d.reason) || 'Gift card could not be applied.';
        st.style.color = '#b9382c';
        st.style.fontWeight = '600';
        st.style.display = 'block';
      }
      _ckRecalcTotals();
    }
  } catch (_) {
    if (!silent && st) { st.textContent = 'Could not check gift card right now.'; st.style.color = '#b9382c'; st.style.display = 'block'; }
  }
}

function bzrOpenGiftCardsModal(tab) {
  const modal = document.getElementById('bzrGiftCardsModal');
  if (modal) modal.style.display = 'flex';
  bzrSwitchGcTab(tab || 'buy');
  _bzrRenderSavedGiftCards();
}

function bzrCloseGiftCardsModal() {
  const modal = document.getElementById('bzrGiftCardsModal');
  if (modal) modal.style.display = 'none';
}

function bzrSwitchGcTab(tab) {
  const buyPanel = document.getElementById('bzrGcBuyPanel');
  const balPanel = document.getElementById('bzrGcBalancePanel');
  const tBuy = document.getElementById('bzrGcTabBuy');
  const tBal = document.getElementById('bzrGcTabBalance');
  const isBal = tab === 'balance';
  if (buyPanel) buyPanel.style.display = isBal ? 'none' : 'block';
  if (balPanel) balPanel.style.display = isBal ? 'block' : 'none';
  if (tBuy) { tBuy.style.borderBottomColor = isBal ? 'transparent' : '#b85c38'; tBuy.style.color = isBal ? '#6b655e' : '#1c1917'; }
  if (tBal) { tBal.style.borderBottomColor = isBal ? '#b85c38' : 'transparent'; tBal.style.color = isBal ? '#1c1917' : '#6b655e'; }
  if (isBal) _bzrRenderSavedGiftCards();
}

function bzrSelectGcAmount(amt) {
  const inp = document.getElementById('bzrGcCustomAmount');
  if (inp) inp.value = String(amt);
  document.querySelectorAll('.bzr-gc-amt-btn').forEach(btn => {
    const match = btn.textContent.trim() === ('$' + amt);
    btn.style.background = match ? '#1c1917' : '#faf8f5';
    btn.style.color = match ? '#fff' : '#1c1917';
    btn.style.border = match ? '2px solid #1c1917' : '1px solid rgba(28,25,23,.16)';
  });
}

function bzrBuyGiftCard() {
  if (typeof _bzrRequireAuthForPurchase === 'function' && !_bzrRequireAuthForPurchase(() => bzrBuyGiftCard(), 'Bazaar Gift Card')) {
    return;
  }
  const amt = Math.round((parseFloat(document.getElementById('bzrGcCustomAmount')?.value || '50') || 50) * 100) / 100;
  if (!Number.isFinite(amt) || amt < 5 || amt > 1000) {
    if (typeof showBzrToast === 'function') showBzrToast('Enter a gift card amount between $5 and $1,000.', '#b9382c');
    return;
  }
  const recipientName = (document.getElementById('bzrGcRecipName')?.value || '').trim();
  const recipientEmail = (document.getElementById('bzrGcRecipEmail')?.value || '').trim();
  const senderName = (document.getElementById('bzrGcSenderName')?.value || '').trim();
  const message = (document.getElementById('bzrGcMessage')?.value || '').trim();

  window._bzrPendingGiftCardPurchase = { amount: amt, recipientName, recipientEmail, senderName, message };
  window._bzrCartBeforeBuyNow = bzrCart;
  bzrCart = [{
    id: 'gc_' + Date.now().toString(36),
    name: `Bazaar Digital Gift Card ($${amt.toFixed(2)})${recipientName ? ' for ' + recipientName : ''}`,
    price: '$' + amt.toFixed(2),
    numeric_price: amt,
    img: '',
    qty: 1,
    cat: 'gift_cards',
    is_digital: true
  }];
  bzrCloseGiftCardsModal();
  openCheckout();
}

function _bzrRenderSavedGiftCards() {
  const listEl = document.getElementById('bzrGcSavedList');
  if (!listEl) return;
  let cards = [];
  try { cards = JSON.parse(localStorage.getItem('bzrMyGiftCards') || '[]') || []; } catch (_) {}
  if (!cards.length) {
    listEl.innerHTML = '<div style="font-size:12px;color:#6b655e;background:#faf8f5;border-radius:10px;padding:12px">No saved gift cards on this browser yet. Buy a Digital Gift Card or look up any code above.</div>';
    return;
  }
  listEl.innerHTML = cards.map(c => `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;background:#faf8f5;border:1px solid rgba(28,25,23,.10);border-radius:10px;padding:10px 12px;margin-bottom:8px">
      <div>
        <div style="font-family:monospace;font-size:13px;font-weight:800;color:#1c1917">${_bzrEscapeHtml(c.code)}</div>
        <div style="font-size:11.5px;color:#0f766e;font-weight:700">Balance: $${Number(c.balance || 0).toFixed(2)} · ${_bzrEscapeHtml((c.status || 'active').toUpperCase())}</div>
      </div>
      <button type="button" onclick="bzrSaveGiftCardForCheckout('${_bzrEscapeHtml(c.code)}')" style="background:#1c1917;color:#fff;border:none;border-radius:8px;padding:7px 11px;font-size:11.5px;font-weight:700;cursor:pointer">Use at Checkout</button>
    </div>
  `).join('');
}

async function bzrCheckGiftCardBalance() {
  const code = (document.getElementById('bzrGcCheckInput')?.value || '').trim().toUpperCase();
  const out = document.getElementById('bzrGcCheckResult');
  if (!code) {
    if (out) out.innerHTML = '<div style="font-size:12px;color:#b9382c">Enter a gift card code first.</div>';
    return;
  }
  if (out) out.innerHTML = '<div style="font-size:12px;color:#6b655e">Checking balance…</div>';
  try {
    const r = await fetch('/api/order-email?action=gift_card_balance&code=' + encodeURIComponent(code));
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.ok && d.found && d.card) {
      const c = d.card;
      out.innerHTML = `<div style="background:#ecfdf5;border:1px solid rgba(63,107,84,.3);border-radius:10px;padding:11px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px">
        <div>
          <div style="font-family:monospace;font-size:13px;font-weight:800;color:#1e3a2f">${_bzrEscapeHtml(c.code)}</div>
          <div style="font-size:12px;color:#166534;font-weight:700">Available Balance: $${Number(c.balance || 0).toFixed(2)} (${_bzrEscapeHtml(c.status || 'active')})</div>
        </div>
        <button type="button" onclick="bzrSaveGiftCardForCheckout('${_bzrEscapeHtml(c.code)}')" style="background:#15803d;color:#fff;border:none;border-radius:8px;padding:7px 11px;font-size:11.5px;font-weight:700;cursor:pointer">Apply at Checkout</button>
      </div>`;
    } else {
      out.innerHTML = `<div style="background:#fef2f2;border:1px solid rgba(185,56,44,.25);border-radius:10px;padding:10px 12px;font-size:12px;color:#7f1d1d">${_bzrEscapeHtml((d && d.error) || 'Gift card code not found.')}</div>`;
    }
  } catch (_) {
    if (out) out.innerHTML = '<div style="font-size:12px;color:#b9382c">Network error checking gift card.</div>';
  }
}

function bzrSaveGiftCardForCheckout(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return;
  try { localStorage.setItem('bzrActiveGiftCard', clean); } catch (_) {}
  const inp = document.getElementById('ckGiftCardInput');
  if (inp) inp.value = clean;
  if (typeof showBzrToast === 'function') showBzrToast(`💳 Saved ${clean} — it will apply automatically at checkout.`, '#0f766e');
}

function bzrOpenSubscriptionsModal() {
  const modal = document.getElementById('bzrSubsModal');
  if (modal) modal.style.display = 'flex';
  const emailEl = document.getElementById('bzrSubLookupEmail');
  const knownEmail = (window.bzrCurrentUser && window.bzrCurrentUser.email) || (document.getElementById('ckEmail')?.value || '').trim();
  if (emailEl && !emailEl.value && knownEmail) emailEl.value = knownEmail;
  bzrLoadSubscriptions();
}

function bzrCloseSubscriptionsModal() {
  const modal = document.getElementById('bzrSubsModal');
  if (modal) modal.style.display = 'none';
}

async function bzrLoadSubscriptions() {
  const bodyEl = document.getElementById('bzrSubsListBody');
  if (!bodyEl) return;
  const email = (document.getElementById('bzrSubLookupEmail')?.value || '').trim();
  let subs = [];
  if (email && email.includes('@')) {
    bodyEl.innerHTML = '<div style="font-size:12.5px;color:#6b655e;padding:12px">Loading subscriptions…</div>';
    try {
      const r = await fetch('/api/order-email?action=subscriptions&email=' + encodeURIComponent(email));
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok && Array.isArray(d.subscriptions)) subs = d.subscriptions;
    } catch (_) {}
  }
  if (!subs.length) {
    try { subs = JSON.parse(localStorage.getItem('bzrMySubscriptions') || '[]') || []; } catch (_) {}
  }
  if (!subs.length) {
    bodyEl.innerHTML = '<div style="font-size:12.5px;color:#6b655e;background:#faf8f5;border-radius:10px;padding:16px;text-align:center">No Auto-Deliver subscriptions found yet. Open any product and choose <strong>Auto-Deliver &amp; Save 10%</strong> to start a recurring plan.</div>';
    return;
  }
  bodyEl.innerHTML = subs.map(s => {
    const st = String(s.status || 'active').toLowerCase();
    const badgeColor = st === 'active' ? '#15803d' : st === 'paused' ? '#b45309' : '#b9382c';
    const badgeBg = st === 'active' ? '#dcfce7' : st === 'paused' ? '#fef3c7' : '#fee2e2';
    return `<div style="border:1px solid rgba(28,25,23,.12);border-radius:12px;padding:12px 14px;margin-bottom:10px;background:#fff">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
        <div>
          <div style="font-size:13.5px;font-weight:700;color:#1c1917">${_bzrEscapeHtml(s.productName || 'Bazaar Item')}</div>
          <div style="font-size:11.5px;color:#57534e;margin-top:2px">$${Number(s.unitPrice || 0).toFixed(2)}/delivery (10% off) · ${_bzrEscapeHtml(s.intervalLabel || 'Every Month')} · Next: ${_bzrEscapeHtml(s.nextDeliveryDate || 'Scheduled')}</div>
        </div>
        <span style="background:${badgeBg};color:${badgeColor};font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:999px;text-transform:uppercase">${_bzrEscapeHtml(st)}</span>
      </div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        ${st !== 'active' ? `<button type="button" onclick="bzrChangeSubStatus('${_bzrEscapeHtml(s.id)}','active','${_bzrEscapeHtml(s.customerEmail || email)}')" style="background:#15803d;color:#fff;border:none;border-radius:8px;padding:6px 11px;font-size:11.5px;font-weight:700;cursor:pointer">▶ Resume</button>` : ''}
        ${st === 'active' ? `<button type="button" onclick="bzrChangeSubStatus('${_bzrEscapeHtml(s.id)}','paused','${_bzrEscapeHtml(s.customerEmail || email)}')" style="background:#fffbeb;border:1px solid rgba(180,83,9,.3);color:#92400e;border-radius:8px;padding:6px 11px;font-size:11.5px;font-weight:700;cursor:pointer">⏸ Pause</button>` : ''}
        ${st !== 'cancelled' ? `<button type="button" onclick="bzrChangeSubStatus('${_bzrEscapeHtml(s.id)}','cancelled','${_bzrEscapeHtml(s.customerEmail || email)}')" style="background:#fef2f2;border:1px solid rgba(185,56,44,.25);color:#991b1b;border-radius:8px;padding:6px 11px;font-size:11.5px;font-weight:700;cursor:pointer">✕ Cancel</button>` : ''}
      </div>
    </div>`;
  }).join('');
}

async function bzrChangeSubStatus(id, status, email) {
  try {
    const r = await fetch('/api/order-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_subscription', id, status, email })
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.ok && d.subscription) {
      if (typeof showBzrToast === 'function') showBzrToast(`🔄 Subscription ${status}.`, '#15803d');
      bzrLoadSubscriptions();
    } else {
      if (typeof showBzrToast === 'function') showBzrToast(d.error || 'Could not update subscription.', '#b9382c');
    }
  } catch (_) {
    if (typeof showBzrToast === 'function') showBzrToast('Network error updating subscription.', '#b9382c');
  }
}

// ── 16. Bazaar 15-Second Product Commercial Videos & Gemini Omni 1.2 Flash Studio ─
window._bzrVideoMap = window._bzrVideoMap || {};
window._bzrVideoEnv = window._bzrVideoEnv || { configured: false, blob_configured: false, prebuilt_count: 190, generated_count: 0 };
window._bzrSpotlightTimer = null;
window._bzrSpotlightPlaying = false;
window._bzrSpotlightVoiceOn = false;
window._bzrSpotlightElapsed = 0;

function _bzrAllKnownProducts() {
  const realPool = typeof getRealCatalogPool === 'function' ? getRealCatalogPool() : [];
  const rawList = [
    ...(Array.isArray(window._bzrUserListings) ? window._bzrUserListings : []),
    ...realPool,
    ...(typeof _liveSupplierProducts !== 'undefined' ? _liveSupplierProducts : []),
    ...(typeof _syncedSupplierProducts !== 'undefined' ? _syncedSupplierProducts : []),
    ...(Array.isArray(window._bzrApiProducts) ? window._bzrApiProducts : []),
    ...(typeof DEMO_PRODUCTS !== 'undefined' ? DEMO_PRODUCTS : [])
  ];
  const seen = new Set();
  const out = [];
  for (const p of rawList) {
    if (!p || !p.id || seen.has(String(p.id))) continue;
    seen.add(String(p.id));
    out.push(p);
  }
  return out;
}

function bzrRefreshVideoBadges() {
  document.querySelectorAll('.bzr-card-vid-pill').forEach(btn => {
    const pid = btn.getAttribute('data-vid-pid');
    if (pid && window._bzrVideoMap && window._bzrVideoMap[pid]) {
      btn.style.background = '#0f172a';
      btn.style.border = 'none';
      btn.style.color = '#5eead4';
      btn.textContent = '🎬 HD Ad';
    }
  });
  const cntBadge = document.getElementById('bzrVhCountBadge');
  if (cntBadge) {
    const total = Object.keys(window._bzrVideoMap || {}).length;
    cntBadge.textContent = String(total || 190);
  }
  if (window._bzrActivePdpProd && typeof bzrInitPdpVideo === 'function') {
    bzrInitPdpVideo(window._bzrActivePdpProd);
  }
}

async function bzrLoadVideoCatalog() {
  try {
    const [staticRes, apiRes] = await Promise.allSettled([
      fetch('/catalog-videos.json').then(r => r.ok ? r.json() : null),
      fetch('/api/order-email?action=product_videos').then(r => r.ok ? r.json() : null)
    ]);
    const staticMap = (staticRes.status === 'fulfilled' && staticRes.value && typeof staticRes.value === 'object') ? staticRes.value : {};
    const apiData = (apiRes.status === 'fulfilled' && apiRes.value && typeof apiRes.value === 'object') ? apiRes.value : {};
    const genMap = (apiData.generated_videos && typeof apiData.generated_videos === 'object') ? apiData.generated_videos : {};
    window._bzrVideoMap = { ...staticMap, ...genMap };
    window._bzrVideoEnv = {
      configured: Boolean(apiData.configured),
      blob_configured: Boolean(apiData.blob_configured),
      prebuilt_count: Object.keys(staticMap).length,
      generated_count: Object.keys(genMap).length
    };
    bzrRefreshVideoBadges();
  } catch (_) {}
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bzrLoadVideoCatalog);
} else {
  bzrLoadVideoCatalog();
}

function bzrInitPdpVideo(prod) {
  const bar = document.getElementById('bzrPdpVideoBar');
  if (!bar || !prod) return;
  const entry = (window._bzrVideoMap || {})[String(prod.id)];
  const safeId = String(prod.id).replace(/'/g, "\\'");
  bar.style.display = 'block';
  if (entry && entry.videoUrl) {
    bar.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:#0f172a;color:#fff;border-radius:11px;padding:9px 12px">
      <div style="display:flex;align-items:center;gap:8px">
        <span style="background:#14b8a6;color:#042f2e;font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px">HD AD · ${Number(entry.duration || 15)}s</span>
        <span style="font-size:12px;font-weight:700">HD Product Commercial Ready</span>
      </div>
      <div style="display:flex;gap:6px">
        <button type="button" onclick="bzrOpenProductVideoModal('${safeId}')" style="background:#14b8a6;color:#042f2e;border:none;border-radius:7px;padding:6px 11px;font-size:11.5px;font-weight:800;cursor:pointer">▶ Watch Video Ad</button>
        <button type="button" onclick="bzrOpenStudioForProduct('${safeId}')" style="background:rgba(255,255,255,.14);color:#5eead4;border:none;border-radius:7px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">✨ New 15s AI Ad</button>
      </div>
    </div>`;
  } else {
    bar.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:#f0fdfa;border:1px solid rgba(13,148,136,.28);color:#0f172a;border-radius:11px;padding:9px 12px">
      <div style="font-size:12px;font-weight:700;color:#0f766e">🎬 15-Second Bazaar Ad Spotlight Available</div>
      <div style="display:flex;gap:6px">
        <button type="button" onclick="bzrOpenProductVideoModal('${safeId}')" style="background:#0f766e;color:#fff;border:none;border-radius:7px;padding:6px 11px;font-size:11.5px;font-weight:800;cursor:pointer">▶ Watch 15s Ad</button>
        <button type="button" onclick="bzrOpenStudioForProduct('${safeId}')" style="background:#fff;color:#0f766e;border:1px solid rgba(13,148,136,.35);border-radius:7px;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer">✨ Gemini 15s AI</button>
      </div>
    </div>`;
  }
}

function _bzrStopSpotlightTimers() {
  if (window._bzrSpotlightTimer) {
    clearInterval(window._bzrSpotlightTimer);
    window._bzrSpotlightTimer = null;
  }
  window._bzrSpotlightPlaying = false;
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
}

function bzrCloseAdPlayerModal() {
  _bzrStopSpotlightTimers();
  const vid = document.getElementById('bzrAdVideoEl');
  if (vid) { try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (_) {} }
  const modal = document.getElementById('bzrAdPlayerModal');
  if (modal) modal.style.display = 'none';
}

function bzrOpenProductVideoModal(productId) {
  const pid = String(productId || '').trim();
  const entry = (window._bzrVideoMap || {})[pid] || null;
  let prod = (typeof _findProduct === 'function' ? _findProduct(pid) : null)
    || _bzrAllKnownProducts().find(p => String(p.id) === pid);
  if (!prod && entry) {
    prod = { id: pid, name: entry.title, price: '$' + Number(entry.priceUsd || 0).toFixed(2), numeric_price: Number(entry.priceUsd || 0), cat: entry.category || 'tech', img: entry.coverUrl || '' };
  }
  if (!prod) return;

  _bzrStopSpotlightTimers();
  const modal = document.getElementById('bzrAdPlayerModal');
  const titleEl = document.getElementById('bzrAdPlayerTitle');
  const badgeEl = document.getElementById('bzrAdPlayerBadge');
  const priceEl = document.getElementById('bzrAdPlayerPrice');
  const vidWrap = document.getElementById('bzrAdVideoWrap');
  const vidEl = document.getElementById('bzrAdVideoEl');
  const spotStage = document.getElementById('bzrAdSpotlightStage');
  const spotCtrls = document.getElementById('bzrAdSpotlightCtrls');

  const numP = _bbNumericPrice(prod);
  const priceTxt = numP > 0 ? '$' + numP.toFixed(2) : (prod.price || '$—');
  if (titleEl) titleEl.textContent = prod.name || 'Bazaar Product';
  if (priceEl) priceEl.textContent = priceTxt;

  const safeName = String(prod.name || 'Bazaar Item').replace(/'/g, "\\'");
  const cartBtn = document.getElementById('bzrAdPlayerCartBtn');
  const buyBtn = document.getElementById('bzrAdPlayerBuyBtn');
  const studioBtn = document.getElementById('bzrAdPlayerStudioBtn');
  if (cartBtn) cartBtn.onclick = () => addToCart(prod.id, prod.name);
  if (buyBtn) buyBtn.onclick = () => { bzrCloseAdPlayerModal(); buyNow(prod.id, prod.name); };
  if (studioBtn) studioBtn.onclick = () => { bzrCloseAdPlayerModal(); bzrOpenStudioForProduct(prod.id); };

  if (entry && entry.videoUrl) {
    if (badgeEl) badgeEl.textContent = `🎬 BAZAAR HD COMMERCIAL · ${Number(entry.duration || 15)}S · STUDIO AUDIO`;
    if (vidWrap) vidWrap.style.display = 'block';
    if (spotStage) spotStage.style.display = 'none';
    if (spotCtrls) spotCtrls.style.display = 'none';
    if (vidEl) {
      vidEl.playsInline = true;
      vidEl.setAttribute('playsinline', '');
      vidEl.setAttribute('webkit-playsinline', '');
      vidEl.poster = entry.coverUrl || prod.img || '';
      vidEl.src = entry.videoUrl;
      vidEl.muted = false;
      vidEl.play().catch(() => {
        vidEl.defaultMuted = true;
        vidEl.muted = true;
        vidEl.setAttribute('muted', '');
        vidEl.play().catch(() => {});
      });
    }
  } else {
    if (badgeEl) badgeEl.textContent = '🎬 BAZAAR 15-SECOND SPOTLIGHT COMMERCIAL';
    if (vidWrap) vidWrap.style.display = 'none';
    if (spotStage) spotStage.style.display = 'block';
    if (spotCtrls) spotCtrls.style.display = 'flex';
    _bzrStartSpotlightAd(prod, priceTxt);
  }
  if (modal) modal.style.display = 'flex';
}

function _bzrStartSpotlightAd(prod, priceTxt) {
  const imgs = (typeof _getProductImages === 'function' ? _getProductImages(prod) : [])
    .map(it => (typeof it === 'string' ? it : (it && it.url)))
    .filter(u => u && u.startsWith('http'));
  if (!imgs.length && prod.img && String(prod.img).startsWith('http')) imgs.push(prod.img);
  window._bzrSpotImgs = imgs;
  const deptEl = document.getElementById('bzrAdSpotlightDept');
  if (deptEl) deptEl.textContent = `BAZAAR · ${(typeof _catLabel === 'function' ? _catLabel(prod.cat) : (prod.cat || 'FEATURED')).toUpperCase()}`;

  window._bzrSpotBeats = [
    `Meet ${prod.name}`,
    `Curated by Bazaar · Fast US Tracked Delivery`,
    `Today on Bazaar for ${priceTxt}`,
    `Tap Buy Now or Add to Cart to Order Today`
  ];
  window._bzrSpotlightElapsed = 0;
  window._bzrSpotlightPlaying = true;
  const playBtn = document.getElementById('bzrAdSpotPlayBtn');
  if (playBtn) playBtn.textContent = '⏸ Pause 15s Ad';
  _bzrRenderSpotlightFrame();

  if (window._bzrSpotlightVoiceOn) _bzrSpeakSpotlight(prod, priceTxt);

  window._bzrSpotlightTimer = setInterval(() => {
    if (!window._bzrSpotlightPlaying) return;
    window._bzrSpotlightElapsed = (window._bzrSpotlightElapsed + 0.25);
    if (window._bzrSpotlightElapsed >= 15.0) window._bzrSpotlightElapsed = 0;
    _bzrRenderSpotlightFrame();
  }, 250);
}

function _bzrRenderSpotlightFrame() {
  const t = Number(window._bzrSpotlightElapsed || 0);
  const beatIdx = Math.min(3, Math.floor(t / 3.75));
  const beats = window._bzrSpotBeats || ['Featured on Bazaar'];
  const imgs = window._bzrSpotImgs || [];
  const capEl = document.getElementById('bzrAdSpotlightCaption');
  const barEl = document.getElementById('bzrAdSpotlightBar');
  const timeEl = document.getElementById('bzrAdSpotlightTimer');
  const imgEl = document.getElementById('bzrAdSpotlightImg');
  if (capEl) capEl.textContent = beats[beatIdx] || beats[0];
  if (barEl) barEl.style.width = `${Math.min(100, (t / 15) * 100).toFixed(1)}%`;
  if (timeEl) {
    const secStr = String(Math.floor(t)).padStart(2, '0');
    timeEl.textContent = `00:${secStr} / 00:15`;
  }
  if (imgEl && imgs.length) {
    const wantSrc = imgs[beatIdx % imgs.length];
    if (imgEl.getAttribute('data-cur') !== wantSrc) {
      imgEl.setAttribute('data-cur', wantSrc);
      imgEl.src = wantSrc;
    }
    const zoom = 1.0 + (t / 15) * 0.14;
    imgEl.style.transform = `scale(${zoom.toFixed(3)})`;
  }
}

function _bzrSpeakSpotlight(prod, priceTxt) {
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      `Discover ${prod.name}, curated on Bazaar for ${priceTxt} with fast tracked shipping. Shop now.`
    );
    u.rate = 1.02;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}

function bzrToggleSpotlightPlay() {
  window._bzrSpotlightPlaying = !window._bzrSpotlightPlaying;
  const btn = document.getElementById('bzrAdSpotPlayBtn');
  if (btn) btn.textContent = window._bzrSpotlightPlaying ? '⏸ Pause 15s Ad' : '▶ Play 15s Ad';
}

function bzrToggleSpotlightVoice() {
  window._bzrSpotlightVoiceOn = !window._bzrSpotlightVoiceOn;
  const btn = document.getElementById('bzrAdSpotVoiceBtn');
  if (btn) btn.textContent = window._bzrSpotlightVoiceOn ? '🔊 Voiceover: On' : '🔊 Voiceover: Off';
  try { if (!window._bzrSpotlightVoiceOn && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
}

async function bzrOpenVideoHubModal(tab) {
  const modal = document.getElementById('bzrVideoHubModal');
  if (modal) modal.style.display = 'flex';
  if (!Object.keys(window._bzrVideoMap || {}).length) {
    await bzrLoadVideoCatalog();
  }
  bzrSwitchVideoHubTab(tab || 'feed');
}

function bzrCloseVideoHubModal() {
  const modal = document.getElementById('bzrVideoHubModal');
  if (modal) modal.style.display = 'none';
}

function bzrSwitchVideoHubTab(tab) {
  const isStudio = tab === 'studio';
  const fPanel = document.getElementById('bzrVhFeedPanel');
  const sPanel = document.getElementById('bzrVhStudioPanel');
  const tFeed = document.getElementById('bzrVhTabFeed');
  const tStudio = document.getElementById('bzrVhTabStudio');
  if (fPanel) fPanel.style.display = isStudio ? 'none' : 'block';
  if (sPanel) sPanel.style.display = isStudio ? 'block' : 'none';
  if (tFeed) { tFeed.style.borderBottomColor = isStudio ? 'transparent' : '#0d9488'; tFeed.style.color = isStudio ? '#6b655e' : '#1c1917'; }
  if (tStudio) { tStudio.style.borderBottomColor = isStudio ? '#0d9488' : 'transparent'; tStudio.style.color = isStudio ? '#1c1917' : '#6b655e'; }
  if (isStudio) _bzrInitStudioPanel();
  else bzrRenderVideoHubFeed();
}

function bzrRenderVideoHubFeed() {
  const grid = document.getElementById('bzrVhFeedGrid');
  if (!grid) return;
  const q = (document.getElementById('bzrVhSearchInput')?.value || '').trim().toLowerCase();
  const cat = (document.getElementById('bzrVhCatFilter')?.value || '').trim().toLowerCase();
  const items = Object.values(window._bzrVideoMap || {}).filter(v => {
    if (cat && String(v.category || '').toLowerCase() !== cat) return false;
    if (q && !`${v.title || ''} ${v.categoryLabel || ''} ${v.productId || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (!items.length) {
    grid.innerHTML = '<div style="grid-column:1/-1;padding:24px;text-align:center;color:#6b655e;font-size:13px">No video commercials match that filter yet. Switch to <strong>Gemini 15s AI Video Studio</strong> to generate a new commercial!</div>';
    return;
  }
  grid.innerHTML = items.slice(0, 60).map(v => {
    const pidEsc = _bzrEscapeHtml(v.productId);
    const titleEsc = _bzrEscapeHtml(v.title || 'Bazaar Commercial');
    const coverEsc = _bzrEscapeHtml(v.coverUrl || '');
    const priceStr = v.priceUsd ? '$' + Number(v.priceUsd).toFixed(2) : '';
    return `<div style="border:1px solid rgba(28,25,23,.12);border-radius:12px;overflow:hidden;background:#fff;display:flex;flex-direction:column">
      <div onclick="bzrOpenProductVideoModal('${pidEsc}')" style="position:relative;height:130px;background:#0f172a;cursor:pointer;overflow:hidden">
        ${coverEsc ? `<img src="${coverEsc}" alt="${titleEsc}" loading="lazy" style="width:100%;height:100%;object-fit:cover;opacity:.92"/>` : ''}
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.22)">
          <span style="width:38px;height:38px;border-radius:50%;background:rgba(20,184,166,.92);color:#042f2e;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:900">▶</span>
        </div>
        <span style="position:absolute;bottom:6px;right:6px;background:rgba(0,0,0,.78);color:#fff;font-size:10px;font-weight:800;padding:2px 6px;border-radius:5px">${Number(v.duration || 15)}s</span>
      </div>
      <div style="padding:9px 10px;flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:6px">
        <div>
          <div style="font-size:11.5px;font-weight:700;color:#1c1917;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${titleEsc}</div>
          ${priceStr ? `<div style="font-size:12.5px;font-weight:800;color:#b85c38;margin-top:2px">${priceStr}</div>` : ''}
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" onclick="bzrOpenProductVideoModal('${pidEsc}')" style="flex:1;background:#0f172a;color:#fff;border:none;border-radius:7px;padding:6px;font-size:11px;font-weight:700;cursor:pointer">▶ Play Ad</button>
          <button type="button" onclick="addToCart('${pidEsc}','${titleEsc.replace(/'/g, '')}')" style="background:#f3efe9;color:#1c1917;border:1px solid rgba(28,25,23,.14);border-radius:7px;padding:6px 8px;font-size:11px;font-weight:700;cursor:pointer">+ Cart</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function _bzrInitStudioPanel(preselectProductId) {
  const envEl = document.getElementById('bzrVhEnvStatus');
  const env = window._bzrVideoEnv || {};
  if (envEl) {
    if (env.configured) {
      envEl.innerHTML = `<div style="background:#ecfdf5;border:1px solid rgba(21,128,61,.3);border-radius:10px;padding:9px 12px;font-size:12px;color:#14532d"><strong>✓ Gemini Omni 1.2 Flash Ready</strong> · ${Number(env.prebuilt_count || 190)} prebuilt catalog ads + ${Number(env.generated_count || 0)} newly generated ads.</div>`;
    } else {
      envEl.innerHTML = `<div style="background:#fffbeb;border:1px solid rgba(180,83,9,.35);border-radius:10px;padding:10px 12px;font-size:12px;color:#78350f"><strong>Action Needed for New AI Video Generation:</strong> Add <code>GEMINI_API_KEY</code> (and <code>BLOB_READ_WRITE_TOKEN</code> for permanent CDN MP4 URLs) in Bazaar's Vercel Environment Variables. Until then, all ${Number(env.prebuilt_count || 190)} prebuilt HD MP4 ads and the instant 15s Spotlight Ad player work across every product.</div>`;
    }
  }
  const sel = document.getElementById('bzrStudioProductSelect');
  if (sel) {
    const pool = _bzrAllKnownProducts().slice(0, 250);
    sel.innerHTML = pool.map(p => {
      const hasVid = Boolean((window._bzrVideoMap || {})[p.id]);
      const pStr = _bbNumericPrice(p) > 0 ? ' · $' + _bbNumericPrice(p).toFixed(2) : '';
      return `<option value="${_bzrEscapeHtml(String(p.id))}">${hasVid ? '🎬 ' : '🆕 '}${_bzrEscapeHtml(String(p.name || 'Item').slice(0, 68))}${pStr}</option>`;
    }).join('');
    if (preselectProductId && pool.some(p => String(p.id) === String(preselectProductId))) {
      sel.value = String(preselectProductId);
    }
    bzrOnStudioProductChange();
  }
}

function bzrOnStudioProductChange() {
  const sel = document.getElementById('bzrStudioProductSelect');
  const promptEl = document.getElementById('bzrStudioPrompt');
  if (!sel || !promptEl) return;
  const prod = _bzrAllKnownProducts().find(p => String(p.id) === sel.value);
  if (!prod) return;
  const pNum = _bbNumericPrice(prod);
  const priceTxt = pNum > 0 ? `$${pNum.toFixed(2)}` : '';
  const dur = document.getElementById('bzrStudioDuration')?.value || '15';
  promptEl.value = `Sleek ${dur}-second Bazaar commercial showcasing "${prod.name}"` +
    `${prod.cat ? ` (${_catLabel ? _catLabel(prod.cat) : prod.cat})` : ''}` +
    `${priceTxt ? ` priced at ${priceTxt}` : ''}. Clean modern studio surface with warm architectural key light, slow cinematic camera orbit highlighting texture and everyday usefulness, ending in a crisp hero frame.`;
}

function bzrOpenStudioForProduct(productId) {
  bzrOpenVideoHubModal('studio').then(() => _bzrInitStudioPanel(productId));
}

async function _bzrGenerateOneGeminiAd(prod, opts, onStatus) {
  const res = await fetch('/api/order-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'generate_product_video',
      productId: String(prod.id),
      productName: prod.name,
      price: _bbNumericPrice(prod) > 0 ? ('$' + _bbNumericPrice(prod).toFixed(2)) : (prod.price || ''),
      category: prod.cat || '',
      imageUrl: (prod.img && String(prod.img).startsWith('http')) ? prod.img : '',
      duration: Number(opts.duration || 15),
      aspectRatio: opts.aspectRatio || '16:9',
      resolution: opts.resolution || '720p',
      withSound: opts.withSound !== false,
      prompt: opts.prompt || ''
    })
  });
  const startData = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(startData.error || 'Could not start Gemini AI video.');

  if (startData.status === 'completed' && startData.videoUrl) {
    if (startData.video) window._bzrVideoMap[String(prod.id)] = startData.video;
    else window._bzrVideoMap[String(prod.id)] = { productId: String(prod.id), title: prod.name, videoUrl: startData.videoUrl, coverUrl: prod.img || '', duration: Number(opts.duration || 15) };
    bzrRefreshVideoBadges();
    return startData;
  }

  const id = startData.id;
  if (!id) throw new Error('Missing Gemini interaction id.');
  for (let attempt = 0; attempt < 40; attempt++) {
    await new Promise(r => setTimeout(r, 4500));
    const pRes = await fetch(
      `/api/order-email?action=poll_product_video&id=${encodeURIComponent(id)}&product_id=${encodeURIComponent(String(prod.id))}&product_name=${encodeURIComponent(prod.name || '')}&duration=${encodeURIComponent(String(opts.duration || 15))}&aspect_ratio=${encodeURIComponent(opts.aspectRatio || '16:9')}&resolution=${encodeURIComponent(opts.resolution || '720p')}&cover_url=${encodeURIComponent((prod.img && String(prod.img).startsWith('http')) ? prod.img : '')}`
    );
    const pData = await pRes.json().catch(() => ({}));
    if (!pRes.ok) throw new Error(pData.error || 'Error polling Gemini AI video.');
    if (onStatus) onStatus(pData.status || 'processing');
    if (pData.status === 'completed' && pData.videoUrl) {
      window._bzrVideoMap[String(prod.id)] = pData.video || {
        productId: String(prod.id),
        title: prod.name,
        videoUrl: pData.videoUrl,
        coverUrl: prod.img || '',
        duration: Number(opts.duration || 15)
      };
      bzrRefreshVideoBadges();
      return pData;
    }
    if (['failed', 'cancelled', 'incomplete'].includes(pData.status)) {
      throw new Error(pData.error || `Generation ended (${pData.status})`);
    }
  }
  throw new Error('Timed out waiting for Gemini video rendering.');
}

async function bzrGenerateGeminiAd() {
  const pid = document.getElementById('bzrStudioProductSelect')?.value || '';
  const prod = _bzrAllKnownProducts().find(p => String(p.id) === pid) || { id: 'custom_' + Date.now(), name: 'Bazaar Featured Product', price: '', cat: 'tech', img: '' };
  const prompt = (document.getElementById('bzrStudioPrompt')?.value || '').trim();
  const duration = Number(document.getElementById('bzrStudioDuration')?.value || 15);
  const aspectRatio = document.getElementById('bzrStudioRatio')?.value || '16:9';
  const resolution = document.getElementById('bzrStudioRes')?.value || '720p';
  const withSound = Boolean(document.getElementById('bzrStudioSound')?.checked);
  const btn = document.getElementById('bzrStudioGenBtn');
  const box = document.getElementById('bzrStudioStatusBox');

  if (btn) { btn.disabled = true; btn.textContent = 'Generating 15s AI Commercial…'; }
  if (box) box.innerHTML = `<div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:11px 13px;font-size:12.5px;color:#0f766e">⏳ Submitting "${_bzrEscapeHtml(prod.name)}" (${duration}s ${resolution} ${aspectRatio}) to Gemini Omni 1.2 Flash…</div>`;
  try {
    const out = await _bzrGenerateOneGeminiAd(prod, { prompt, duration, aspectRatio, resolution, withSound }, (st) => {
      if (box) box.innerHTML = `<div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:11px 13px;font-size:12.5px;color:#0f766e">🎬 Rendering ${duration}s Gemini AI commercial (${_bzrEscapeHtml(st)})…</div>`;
    });
    if (box) {
      box.innerHTML = `<div style="background:#0f172a;color:#fff;border-radius:12px;padding:12px">
        <div style="font-size:12px;font-weight:800;color:#5eead4;margin-bottom:8px">✓ ${duration}s Gemini AI Commercial Ready for ${_bzrEscapeHtml(prod.name)}</div>
        <video controls autoplay playsinline src="${_bzrEscapeHtml(out.videoUrl)}" style="width:100%;max-height:300px;border-radius:8px;background:#000"></video>
      </div>`;
    }
  } catch (err) {
    if (box) box.innerHTML = `<div style="background:#fef2f2;border:1px solid rgba(185,56,44,.3);border-radius:10px;padding:10px 12px;font-size:12px;color:#991b1b">${_bzrEscapeHtml(err.message)}</div>`;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '✨ Generate 15s AI Commercial'; }
  }
}

async function bzrRunBatchGeminiAds(count) {
  const n = Math.max(1, Math.min(20, Number(count) || 5));
  const missing = _bzrAllKnownProducts().filter(p => p && p.id && !(window._bzrVideoMap || {})[String(p.id)]).slice(0, n);
  const logBox = document.getElementById('bzrBatchLogBox');
  if (!missing.length) {
    if (logBox) logBox.innerHTML = '<div style="font-size:12px;color:#15803d;font-weight:700">✓ All visible products already have an HD commercial video!</div>';
    return;
  }
  if (logBox) logBox.innerHTML = `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;font-size:12px;color:#334155">Queueing ${missing.length} product(s) for 15-second Gemini Omni 1.2 Flash generation…</div>`;
  let done = 0;
  for (const prod of missing) {
    try {
      await _bzrGenerateOneGeminiAd(prod, { duration: 15, aspectRatio: '16:9', resolution: '720p', withSound: true });
      done++;
      if (logBox) logBox.innerHTML = `<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:10px 12px;font-size:12px;color:#065f46">✓ Generated ${done}/${missing.length}: ${_bzrEscapeHtml(prod.name)} (15s HD)</div>`;
    } catch (err) {
      if (logBox) logBox.innerHTML = `<div style="background:#fef2f2;border:1px solid rgba(185,56,44,.3);border-radius:10px;padding:10px 12px;font-size:12px;color:#991b1b">Stopped at ${done}/${missing.length} (${_bzrEscapeHtml(prod.name)}): ${_bzrEscapeHtml(err.message)}</div>`;
      break;
    }
  }
}

// 17. Left-to-Right Auto-Sliding Hero Banner Carousel
(function () {
  let _bzrHeroIdx = 0;
  let _bzrHeroPaused = false;
  let _bzrHeroHovered = false;
  let _bzrHeroTimer = null;
  let _bzrHeroAnimating = false;

  function _slides() {
    return Array.from(document.querySelectorAll('#bzrHeroStage .bzr-hc-slide'));
  }

  function _syncDots(idx) {
    document.querySelectorAll('#bzrHeroDots .bzr-hc-dot').forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
  }

  function _clearAnimClasses(el) {
    el.classList.remove('enter-ltr', 'exit-ltr', 'enter-rtl', 'exit-rtl');
  }

  function bzrHeroTransition(nextIdx, direction) {
    const slides = _slides();
    if (!slides.length) return;
    const total = slides.length;
    const targetIdx = ((nextIdx % total) + total) % total;
    if (targetIdx === _bzrHeroIdx || _bzrHeroAnimating) return;

    const current = slides[_bzrHeroIdx];
    const incoming = slides[targetIdx];
    const dir = direction === 'rtl' ? 'rtl' : 'ltr';

    _bzrHeroAnimating = true;
    _clearAnimClasses(current);
    _clearAnimClasses(incoming);
    current.classList.remove('is-active');
    incoming.classList.remove('is-active');

    void incoming.offsetWidth;
    current.classList.add(dir === 'ltr' ? 'exit-ltr' : 'exit-rtl');
    incoming.classList.add(dir === 'ltr' ? 'enter-ltr' : 'enter-rtl');

    _bzrHeroIdx = targetIdx;
    _syncDots(targetIdx);

    setTimeout(() => {
      _clearAnimClasses(current);
      _clearAnimClasses(incoming);
      incoming.classList.add('is-active');
      _bzrHeroAnimating = false;
    }, 600);
  }

  window.bzrHeroStep = function (delta) {
    const slides = _slides();
    if (!slides.length) return;
    if (Number(delta) < 0) {
      bzrHeroTransition(_bzrHeroIdx - 1, 'rtl');
    } else {
      bzrHeroTransition(_bzrHeroIdx + 1, 'ltr');
    }
    bzrHeroStartTimer();
  };

  window.bzrHeroGoTo = function (idx) {
    bzrHeroTransition(Number(idx) || 0, 'ltr');
    bzrHeroStartTimer();
  };

  window.bzrHeroTogglePause = function () {
    _bzrHeroPaused = !_bzrHeroPaused;
    const btn = document.getElementById('bzrHeroPauseBtn');
    if (btn) {
      btn.textContent = _bzrHeroPaused ? '▶' : '❚❚';
      btn.setAttribute('aria-label', _bzrHeroPaused ? 'Play carousel' : 'Pause carousel');
    }
    if (_bzrHeroPaused) {
      if (_bzrHeroTimer) { clearInterval(_bzrHeroTimer); _bzrHeroTimer = null; }
    } else {
      bzrHeroStartTimer();
    }
  };

  window.bzrHeroSetHover = function (flag) {
    _bzrHeroHovered = Boolean(flag);
  };

  window.bzrHeroQuickSearch = function (term) {
    const inp = document.getElementById('searchInput');
    if (inp) inp.value = String(term || '');
    if (typeof bzrCloseSearchAutocomplete === 'function') bzrCloseSearchAutocomplete();
    if (typeof doSearch === 'function') doSearch();
    const sec = document.getElementById('productsSection');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  let _bzrHeroBatchCycle = 0;
  const _bzrHeroLiveProducts = [null, null, null];
  const _bzrHeroTileProducts = {};

  const _BZR_DEPT_NAMES = {
    tech: 'TechVault',
    threads: 'Threads & Fits',
    home: 'HomeBase',
    icebox: 'The IceBox',
    beauty: 'Glow Up',
    arena: 'The Arena',
    garage: 'The Garage',
    vault: 'The Vault',
    holiday: 'Holiday & Winter',
    organic: 'Organic Market',
    pantry: 'Global Roots',
    vitalroot: 'VitalRoot',
    books: 'Books',
    deals: 'Super Deals',
  };

  function _deptLabel(cat) {
    const k = String(cat || '').toLowerCase().trim();
    return _BZR_DEPT_NAMES[k] || (k ? k.charAt(0).toUpperCase() + k.slice(1) : 'Bazaar');
  }

  function _fmtHeroPrice(p) {
    if (!p) return 'Shop Now';
    const raw = typeof p.price === 'object' && p.price ? Number(p.price.value) : Number(String(p.price || '').replace(/[^0-9.]/g, ''));
    if (Number.isFinite(raw) && raw > 0) {
      if (typeof _fmtG === 'function') return _fmtG(raw);
      return '$' + raw.toFixed(2);
    }
    return typeof p.price === 'string' && p.price.trim() ? p.price.trim() : 'Shop Now';
  }

  window.bzrHeroJumpCat = function (cat) {
    const el = document.querySelector(`.cat[data-cat="${cat}"]`);
    if (typeof filterCat === 'function') {
      filterCat(el || null, cat);
    }
    const sec = document.getElementById('productsSection');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.bzrHeroOpenLiveCard = function (slotIdx) {
    const prod = _bzrHeroLiveProducts[slotIdx];
    if (prod && prod.id) {
      if (window._bzrVideoMap && window._bzrVideoMap[prod.id] && typeof bzrOpenProductVideoModal === 'function') {
        bzrOpenProductVideoModal(String(prod.id));
        return;
      }
      if (typeof viewProduct === 'function') {
        viewProduct(String(prod.id));
        return;
      }
    }
    if (typeof bzrOpenVideoHubModal === 'function') bzrOpenVideoHubModal('videos');
  };

  window.bzrHeroOpenTile = function (slotKey, fallbackCat) {
    const prod = _bzrHeroTileProducts[slotKey];
    if (prod && prod.id && typeof viewProduct === 'function') {
      viewProduct(String(prod.id));
      return;
    }
    window.bzrHeroJumpCat(fallbackCat || '');
  };

  function bzrHeroStartTimer() {
    if (_bzrHeroTimer) { clearInterval(_bzrHeroTimer); _bzrHeroTimer = null; }
    if (_bzrHeroPaused) return;
    _bzrHeroTimer = setInterval(() => {
      if (_bzrHeroPaused || _bzrHeroHovered || document.hidden) return;
      const slides = _slides();
      const next = slides.length ? (_bzrHeroIdx + 1) % slides.length : 0;
      if (next === 0) {
        // Each time the carousel completes a loop, rotate in the next wave of Bazaar products across all departments!
        _bzrHeroBatchCycle += 1;
        bzrHydrateHeroCarouselImages();
      }
      bzrHeroTransition(next, 'ltr');
    }, 5200);
  }

  function _hasValidImg(p) {
    return Boolean(p && p.img && /^https?:\/\//i.test(String(p.img)));
  }

  function _pickByCatOrRegex(products, catList, re, cycleOffset, usedIds) {
    const cats = Array.isArray(catList) ? catList.map(c => c.toLowerCase()) : [];
    const byCat = products.filter(p => _hasValidImg(p) && cats.includes(String(p.cat || '').toLowerCase()) && !usedIds.has(String(p.id)));
    const byRe = re ? products.filter(p => _hasValidImg(p) && re.test(`${p.name || ''} ${p.subcat || ''} ${p.cat || ''}`) && !usedIds.has(String(p.id))) : [];
    const pool = byCat.length ? byCat : (byRe.length ? byRe : products.filter(p => _hasValidImg(p) && !usedIds.has(String(p.id))));
    if (!pool.length) return null;
    const pick = pool[cycleOffset % pool.length];
    if (pick && pick.id) usedIds.add(String(pick.id));
    return pick;
  }

  function _setImgSafe(id, url) {
    const el = document.getElementById(id);
    if (!el || !url) return;
    if (!el.dataset.bzrBound) {
      el.dataset.bzrBound = '1';
      el.onerror = function () {
        this.onerror = null;
        const pool = typeof _bzrAllKnownProducts === 'function'
          ? _bzrAllKnownProducts().filter(_hasValidImg)
          : [];
        if (pool.length) this.src = pool[Math.floor(Math.random() * Math.min(pool.length, 40))].img;
      };
    }
    if (el.src !== url) el.src = url;
  }

  function _setTileProduct(slotKey, imgId, subId, prod) {
    if (!prod) return;
    _bzrHeroTileProducts[slotKey] = prod;
    _setImgSafe(imgId, prod.img);
    const subEl = document.getElementById(subId);
    if (subEl && prod.name) {
      const cleanName = String(prod.name).trim();
      const priceText = _fmtHeroPrice(prod);
      subEl.textContent = `${cleanName.slice(0, 26)}${cleanName.length > 26 ? '…' : ''} · ${priceText}`;
    }
  }

  function bzrHydrateHeroCarouselImages() {
    const allProducts = typeof _bzrAllKnownProducts === 'function' ? _bzrAllKnownProducts() : [];
    const validProducts = allProducts.filter(_hasValidImg);
    const vids = Object.values(window._bzrVideoMap || {});
    if (!validProducts.length && !vids.length) return;

    const countEl = document.getElementById('bzrHcCatalogCount');
    if (countEl && allProducts.length > 50) {
      countEl.textContent = `${allProducts.length.toLocaleString()}+`;
    }

    // Build a cross-department round-robin pool so Bazaar Live showcases products from ALL Bazaar departments (not just 3 tech items!)
    const deptBuckets = new Map();
    for (const p of validProducts) {
      const key = String(p.cat || 'general').toLowerCase().trim() || 'general';
      if (!deptBuckets.has(key)) deptBuckets.set(key, []);
      deptBuckets.get(key).push(p);
    }
    // Prefer products that have HD video ads first inside each department bucket
    const vidMap = window._bzrVideoMap || {};
    for (const arr of deptBuckets.values()) {
      arr.sort((a, b) => (vidMap[b.id] ? 1 : 0) - (vidMap[a.id] ? 1 : 0));
    }
    const bucketKeys = Array.from(deptBuckets.keys());
    const diversifiedPool = [];
    let round = 0;
    while (diversifiedPool.length < Math.min(validProducts.length, 240)) {
      let addedAny = false;
      for (const k of bucketKeys) {
        const list = deptBuckets.get(k);
        if (list && round < list.length) {
          diversifiedPool.push(list[round]);
          addedAny = true;
        }
      }
      if (!addedAny) break;
      round += 1;
    }

    const usedIds = new Set();
    const liveBase = (_bzrHeroBatchCycle * 3) % Math.max(1, diversifiedPool.length);

    for (let i = 0; i < 3; i++) {
      const prod = diversifiedPool[(liveBase + i) % Math.max(1, diversifiedPool.length)];
      if (!prod) continue;
      _bzrHeroLiveProducts[i] = prod;
      if (prod.id) usedIds.add(String(prod.id));
      _setImgSafe(`bzrHcLiveImg${i}`, prod.img);
      const tEl = document.getElementById(`bzrHcLiveTitle${i}`);
      const pEl = document.getElementById(`bzrHcLivePrice${i}`);
      const dEl = document.getElementById(`bzrHcLiveDept${i}`);
      if (tEl) tEl.textContent = prod.name || 'Bazaar Featured Drop';
      if (pEl) pEl.textContent = _fmtHeroPrice(prod);
      if (dEl) dEl.textContent = _deptLabel(prod.cat);
    }

    const c = _bzrHeroBatchCycle;

    // Slide 1: Outlet (TechVault, Threads & Fits, HomeBase)
    _setTileProduct('outlet0', 'bzrHcOutletImg0', 'bzrHcOutletSub0', _pickByCatOrRegex(validProducts, ['tech', 'deals'], /power\s*station|headphone|keyboard|speaker|watch|laptop|charger/i, c, usedIds));
    _setTileProduct('outlet1', 'bzrHcOutletImg1', 'bzrHcOutletSub1', _pickByCatOrRegex(validProducts, ['threads'], /hoodie|jacket|jogger|tee|fleece|sweater|beanie|shirt/i, c, usedIds));
    _setTileProduct('outlet2', 'bzrHcOutletImg2', 'bzrHcOutletSub2', _pickByCatOrRegex(validProducts, ['home'], /pillow|blanket|lamp|mug|decor|kitchen|rug|organizer/i, c, usedIds));

    // Slide 2: HomeBase, Glow Up & Holiday
    _setTileProduct('home0', 'bzrHcHomeImg0', 'bzrHcHomeSub0', _pickByCatOrRegex(validProducts, ['home'], /home|pillow|towel|bed|kitchen|living|candle/i, c + 1, usedIds));
    _setTileProduct('home1', 'bzrHcHomeImg1', 'bzrHcHomeSub1', _pickByCatOrRegex(validProducts, ['beauty'], /serum|skin|beauty|glow|hair|cream|oil|cosmetic|makeup/i, c, usedIds));
    _setTileProduct('home2', 'bzrHcHomeImg2', 'bzrHcHomeSub2', _pickByCatOrRegex(validProducts, ['holiday'], /winter|holiday|beanie|fleece|gift|thermal|scarf/i, c, usedIds));

    // Slide 3: The IceBox, The Vault & Signature Style
    _setTileProduct('vault0', 'bzrHcVaultImg0', 'bzrHcVaultSub0', _pickByCatOrRegex(validProducts, ['icebox'], /watch|ring|chain|bracelet|necklace|jewelry|diamond|pendant/i, c, usedIds));
    _setTileProduct('vault1', 'bzrHcVaultImg1', 'bzrHcVaultSub1', _pickByCatOrRegex(validProducts, ['vault'], /vault|limited|collect|sneaker|luxury|edition/i, c, usedIds));
    _setTileProduct('vault2', 'bzrHcVaultImg2', 'bzrHcVaultSub2', _pickByCatOrRegex(validProducts, ['threads', 'books'], /bag|backpack|hat|cap|jacket|hoodie|book/i, c + 2, usedIds));

    // Slide 4: The Arena, The Garage & Smart Tech
    _setTileProduct('arena0', 'bzrHcArenaImg0', 'bzrHcArenaSub0', _pickByCatOrRegex(validProducts, ['arena'], /gym|fitness|sport|dumbbell|yoga|jersey|training|athletic/i, c, usedIds));
    _setTileProduct('arena1', 'bzrHcArenaImg1', 'bzrHcArenaSub1', _pickByCatOrRegex(validProducts, ['garage'], /tool|garage|auto|car|solar|generator|drill|power/i, c, usedIds));
    _setTileProduct('arena2', 'bzrHcArenaImg2', 'bzrHcArenaSub2', _pickByCatOrRegex(validProducts, ['tech'], /case|mouse|dock|hub|camera|drone|smart|led/i, c + 2, usedIds));

    // Slide 5: Organic Market, Global Roots & VitalRoot
    _setTileProduct('org0', 'bzrHcOrgImg0', 'bzrHcOrgSub0', _pickByCatOrRegex(validProducts, ['organic'], /organic|natural|honey|tea|produce|farm|green/i, c, usedIds));
    _setTileProduct('org1', 'bzrHcOrgImg1', 'bzrHcOrgSub1', _pickByCatOrRegex(validProducts, ['pantry'], /spice|rice|pepper|sauce|jollof|gari|palm|yam|plantain/i, c, usedIds));
    _setTileProduct('org2', 'bzrHcOrgImg2', 'bzrHcOrgSub2', _pickByCatOrRegex(validProducts, ['vitalroot'], /herbal|vitamin|moss|moringa|ginger|turmeric|wellness|supplement/i, c, usedIds));

    // Slide 6: New Arrivals (3D & Filament, Power & Solar, Retro & Gamepads)
    _setTileProduct('new0', 'bzrHcNewImg0', 'bzrHcNewSub0', _pickByCatOrRegex(validProducts, ['tech'], /filament|3d\s*print|pla|petg|resin/i, c, usedIds));
    _setTileProduct('new1', 'bzrHcNewImg1', 'bzrHcNewSub1', _pickByCatOrRegex(validProducts, ['garage', 'tech'], /power\s*station|lifepo4|batter|solar/i, c + 1, usedIds));
    _setTileProduct('new2', 'bzrHcNewImg2', 'bzrHcNewSub2', _pickByCatOrRegex(validProducts, ['tech', 'arena'], /controller|gamepad|handheld|retro|console/i, c, usedIds));
  }

  window.bzrHydrateHeroCarouselImages = bzrHydrateHeroCarouselImages;

  window.addEventListener('DOMContentLoaded', () => {
    bzrHeroStartTimer();
    setTimeout(bzrHydrateHeroCarouselImages, 900);
    setTimeout(bzrHydrateHeroCarouselImages, 2600);
    setTimeout(bzrHydrateHeroCarouselImages, 5500);
    setTimeout(bzrHydrateHeroCarouselImages, 9500);
    // Periodically rotate showcased Bazaar Live product cards while viewing Slide 0 so users see fresh catalog picks
    setInterval(() => {
      if (_bzrHeroPaused || _bzrHeroHovered || document.hidden) return;
      if (_bzrHeroIdx === 0) {
        _bzrHeroBatchCycle += 1;
        bzrHydrateHeroCarouselImages();
      }
    }, 10500);
    try {
      const spInit = new URLSearchParams(window.location.search);
      const vp = spInit.get('view');
      const cp = spInit.get('cat');
      if (vp === 'eats' && typeof bzrNavEats === 'function') {
        setTimeout(() => bzrNavEats(), 250);
      } else if ((vp === 'organic' || cp === 'organic') && typeof bzrOpenOrganicMarket === 'function') {
        setTimeout(() => bzrOpenOrganicMarket(), 220);
      } else if (vp === 'dept' && typeof bzrOpenDeptHub === 'function') {
        setTimeout(() => bzrOpenDeptHub(), 220);
      }
    } catch (_) {}
    setTimeout(() => {
      if (typeof window.bzrRefreshLocaleLocalWidgets === 'function') window.bzrRefreshLocaleLocalWidgets();
    }, 120);
  });
})();
