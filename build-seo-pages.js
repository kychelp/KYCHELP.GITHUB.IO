const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SITE = 'https://kychelp.github.io';
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data.json'), 'utf8'));
const usedSlugs = new Set();
for (const row of data) {
  const base = String(row.id || 'resource');
  let slug = base, suffix = 2;
  while (usedSlugs.has(slug)) slug = `${base}-${suffix++}`;
  usedSlugs.add(slug);
  row.seoSlug = slug;
}
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

const dimCache = new Map();
function webpDims(filename) {
  if (!filename) return { w: 800, h: 550, attr: '' };
  if (dimCache.has(filename)) return dimCache.get(filename);
  let w = 800, h = 550;
  try {
    const buf = fs.readFileSync(path.join(ROOT, 'assets', 'images', filename));
    if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && buf.length >= 30) {
        w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      } else if (chunk === 'VP8 ' && buf.length >= 30) {
        w = buf.readUInt16LE(26) & 0x3fff;
        h = buf.readUInt16LE(28) & 0x3fff;
      } else if (chunk === 'VP8L' && buf.length >= 25) {
        const b = buf.readUInt32LE(21);
        w = (b & 0x3fff) + 1;
        h = ((b >> 14) & 0x3fff) + 1;
      }
    }
  } catch (_) {}
  const res = { w, h, attr: `width="${w}" height="${h}"` };
  dimCache.set(filename, res);
  return res;
}
function webpSize(filename) { return webpDims(filename).attr; }

function pickRelated(row) {
  const seen = new Set([row.id]);
  const out = [];
  for (const x of data) {
    if (!seen.has(x.id) && x.country === row.country && x.documentType === row.documentType) {
      seen.add(x.id); out.push(x); if (out.length >= 3) break;
    }
  }
  for (const x of data) {
    if (!seen.has(x.id) && x.documentType === row.documentType) {
      seen.add(x.id); out.push(x); if (out.length >= 6) break;
    }
  }
  return out;
}

function renderArticleSection(row, related) {
  const a = row.article;
  const articleHtml = a ? `<section class="seo-article">
    <h2>版式与结构解析</h2>
    ${(a.intro || []).map(p => `<p>${esc(p)}</p>`).join('')}
    ${a.fields && a.fields.length ? `<h2>核心字段拆解</h2>
    <table class="field-table"><thead><tr><th>字段区块</th><th>排版与信息说明</th></tr></thead><tbody>
      ${a.fields.map(f => `<tr><td><strong>${esc(f.name)}</strong></td><td>${esc(f.desc)}</td></tr>`).join('')}
    </tbody></table>` : ''}
    ${a.useCases && a.useCases.length ? `<h2>合规研究与原型参考场景</h2>
    <ul>${a.useCases.map(u => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}
    ${a.faq && a.faq.length ? `<h2>常见问题（FAQ）</h2>
    <div>${a.faq.map(item => `<div class="faq-item"><strong>${esc(item.q)}</strong><p class="muted" style="margin:0">${esc(item.a)}</p></div>`).join('')}</div>` : ''}
  </section>` : '';

  const extraGuides = [];
  if (row.documentType === 'Passport' || row.documentType === 'Identity Document') {
    extraGuides.push('<a href="/guides/icao-9303-mrz-validator/" style="color:var(--brand);text-decoration:underline">ICAO 9303 护照与证件 MRZ 机读码校验规则</a>');
  }
  if ((row.format || '').includes('PSD') || (row.format || '').includes('PDF')) {
    extraGuides.push('<a href="/guides/document-dpi-and-font-specs/" style="color:var(--brand);text-decoration:underline">文档版面 DPI 分辨率与字体排版技术规范</a>');
  }
  extraGuides.push('<a href="/guides/claude-code-compliance-guide/" style="color:var(--brand);text-decoration:underline">Claude Code 合规使用与 Persona 身份核验机制完整指南</a>');

  const relatedHtml = related.length ? `<section class="related-section">
    <h2>相关图集推荐</h2>
    <div class="masonry">${related.map(x => `<a class="pin" href="/resources/${encodeURIComponent(x.seoSlug)}/"><div class="pin-media">${x.image ? `<img loading="lazy" decoding="async" ${webpSize(x.image)} src="/assets/images/${encodeURIComponent(x.image)}" alt="${esc(x.title)}">` : ''}<span class="pin-badge">${esc(x.country)} · ${esc(x.format || x.documentType)}</span></div><div class="pin-body"><h3>${esc(x.title)}</h3><div class="pin-meta"><span>${esc(x.documentType)}</span><span>查看解析 →</span></div></div></a>`).join('')}</div>
    <p class="muted" style="margin-top:14px">延伸阅读：${extraGuides.join(' · ')}</p>
  </section>` : '';

  return articleHtml + relatedHtml;
}

const SITE_NAME = 'KYCHelp 全球文档版式研究库';
const NAV_HTML = `<div class="topbar"><div class="wrap"><span>全球文档版式与合规结构研究库</span><span>静态学术与 UI 原型参考目录</span></div></div><header class="header"><div class="wrap nav"><a class="logo" href="/">KYCHelp</a><nav class="menu"><a href="/">首页</a><a href="/#/resources">资源库</a><a href="/#/directory">分类目录</a><a href="/guides/icao-9303-mrz-validator/">MRZ 校验</a><a href="/guides/document-dpi-and-font-specs/">DPI 规范</a><a href="/guides/claude-code-compliance-guide/">合规指南</a></nav><div class="actions"><a class="btn primary" href="/go/?type=home" rel="nofollow">源文件入口</a></div></div></header>`;
const FOOT_HTML = `<footer class="footer"><div class="wrap footgrid"><div><div class="logo" style="color:#fff">KYCHelp</div><p>全球文档版式与合规结构研究库，汇总多国证件、账单与企业资质的字段布局与原型参考。</p></div><div><h3>文档分类</h3><a href="/categories/driver-license/">驾照版式</a><a href="/categories/passport/">护照信息页</a><a href="/categories/identity-document/">ID 卡与身份证</a><a href="/categories/financial-document/">银行对账单</a></div><div><h3>技术专题</h3><a href="/guides/icao-9303-mrz-validator/">ICAO 9303 MRZ 校验</a><a href="/guides/document-dpi-and-font-specs/">DPI 与字体规范</a><a href="/guides/claude-code-compliance-guide/">Persona 核验机制</a></div><div><h3>外部归属</h3><a href="https://www.filzra.com/" rel="noopener">官方源文件目录</a><a href="/go/?type=vip" rel="nofollow">扩展服务说明</a></div></div><div class="wrap"><small>© 2026 KYCHelp · 静态版式与信息架构研究目录 · 严禁用于真实身份或地址核验</small></div></footer>`;

function page(row) {
  const url = `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`;
  const image = row.image ? `${SITE}/assets/images/${encodeURIComponent(row.image)}` : '';
  const altText = `${row.title}（${row.country} · ${row.format || row.documentType} 版式预览图）`;
  const imgObj = image ? (() => { const d = webpDims(row.image); return { '@type': 'ImageObject', url: image, width: d.w, height: d.h, caption: altText }; })() : null;
  const description = row.summary || `${row.title}｜${row.country} · ${row.documentType} 版式结构与字段参考条目。`;
  const related = pickRelated(row);
  const schemas = [
    {
      '@context': 'https://schema.org', '@type': 'WebPage',
      name: row.title, description, url, inLanguage: 'zh-CN',
      ...(imgObj ? { primaryImageOfPage: imgObj } : {})
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: row.documentType, item: `${SITE}/categories/${encodeURIComponent(String(row.documentType || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'template')}/` },
        { '@type': 'ListItem', position: 3, name: row.title, item: url }
      ]
    }
  ];
  if (row.article) {
    schemas.push({
      '@context': 'https://schema.org', '@type': 'Article',
      headline: row.title, description, url, inLanguage: 'zh-CN',
      dateModified: new Date().toISOString().slice(0, 10),
      ...(imgObj ? { image: imgObj } : {}),
      publisher: { '@type': 'Organization', name: SITE_NAME, url: `${SITE}/` }
    });
    if (row.article.faq && row.article.faq.length) {
      schemas.push({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: row.article.faq.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      });
    }
  }
  const metaTag = row.format ? `${esc(row.country)} · ${esc(row.documentType)} · ${esc(row.format)}` : `${esc(row.country)} · ${esc(row.documentType)}`;
  const catLink = `/categories/${encodeURIComponent(String(row.documentType || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'template')}/`;
  const body = `${NAV_HTML}<main class="page wrap"><div class="crumb"><a href="/">首页</a> / <a href="${catLink}">${esc(row.documentType)}</a> / ${esc(row.title)}</div><div class="detail"><div class="detail-img">${image ? `<img fetchpriority="high" decoding="async" ${webpSize(row.image)} style="height:auto" src="${image}" alt="${esc(altText)}">` : ''}</div><div><div class="tag">${metaTag}</div><h1>${esc(row.title)}</h1><p class="muted">${esc(description)}</p><div class="notice">本站仅提供版式结构与信息架构研究参考，严禁用于真实身份或地址核验；原始文件归属外部官方目录。</div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn primary" href="/go/?type=resource&id=${encodeURIComponent(row.id)}" rel="nofollow">查看源文件入口</a><a class="btn" href="${catLink}">浏览同类型目录</a></div></div></div>${renderArticleSection(row, related)}</main>`;
  const title = `${row.title}｜${row.country} ${row.documentType}版式解析 · KYCHelp`;
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(title)}</title><meta name="description" content="${esc(description.slice(0, 300))}"><link rel="canonical" href="${url}"><meta property="og:type" content="${row.article ? 'article' : 'website'}"><meta property="og:site_name" content="${SITE_NAME}"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description.slice(0, 300))}">${image ? `<meta property="og:image" content="${image}"><meta property="og:image:alt" content="${esc(altText)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${esc(altText)}">` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}"><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${JSON.stringify(schemas).replace(/</g, '\\u003c')}</script></head><body><div id="app">${body}${FOOT_HTML}</div></body></html>`;
}

const catSlug = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CATEGORY_META = {
  'driver-license': { zh: '驾照模板', desc: '汇总全球各国及美国各州驾驶证（Driver License）PSD/PDF 版式结构、字段布局与防伪区域参考。' },
  'passport': { zh: '护照模板', desc: '收录全球多国护照信息页（Bio-data Page）与 ICAO 9303 机读区（MRZ）版式参考。' },
  'identity-document': { zh: 'ID 卡与身份证模板', desc: '覆盖各国居民身份证、居留卡（ID Card）正反面字段与双语排版结构参考。' },
  'proof-of-address': { zh: '水电账单与地址证明', desc: '整理水电煤账单、电信账单与商业地址证明单据的版面层级与字段拆解。' },
  'financial-document': { zh: '银行账单与信用卡', desc: '汇总银行对账单（Bank Statement）流水表格与信用卡卡面排版规范参考。' },
  'income-document': { zh: '收入及存款证明', desc: '涵盖薪资单（Paystub）与收入证明文件的 Current/YTD 字段结构参考。' },
  'template': { zh: '企业注册、授权书与证书模板', desc: '收录公司注册证书、品牌授权书、学历证书、出生证明与工作邀请函版式。' },
  'software': { zh: '文档工具与软件', desc: '文档排版、PDF 浏览与矢量设计工具目录索引。' }
};

const byCategory = new Map();
for (const row of data) {
  const cs = catSlug(row.documentType) || 'template';
  if (!byCategory.has(cs)) byCategory.set(cs, { type: row.documentType, rows: [] });
  byCategory.get(cs).rows.push(row);
}

let generatedCategories = 0;
const categoryUrls = [];
for (const [cs, group] of byCategory.entries()) {
  const meta = CATEGORY_META[cs] || { zh: group.type, desc: `${group.type} 分类下的全球文件模板版式目录与字段参考。` };
  const url = `${SITE}/categories/${cs}/`;
  categoryUrls.push(url);
  const schemas = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${meta.zh}（${group.type}）`, description: meta.desc, url, inLanguage: 'zh-CN' },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: meta.zh, item: url }
    ] }
  ];
  const cards = group.rows.map(r => `<a class="pin" href="/resources/${encodeURIComponent(r.seoSlug)}/"><div class="pin-media">${r.image ? `<img loading="lazy" decoding="async" ${webpSize(r.image)} src="/assets/images/${encodeURIComponent(r.image)}" alt="${esc(r.title)}">` : ''}<span class="pin-badge">${esc(r.country)} · ${esc(r.format || r.documentType)}</span></div><div class="pin-body"><h3>${esc(r.title)}</h3><div class="pin-meta"><span>${esc(r.documentType)}</span><span>查看解析 →</span></div></div></a>`).join('');
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(meta.zh)}（${esc(group.type)}）｜共 ${group.rows.length} 个条目 · KYCHelp</title><meta name="description" content="${esc(meta.desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="${SITE_NAME}"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(meta.zh)}｜KYCHelp"><meta property="og:description" content="${esc(meta.desc)}"><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${JSON.stringify(schemas).replace(/</g, '\\u003c')}</script></head><body><div id="app">${NAV_HTML}<main class="page wrap"><div class="crumb"><a href="/">首页</a> / ${esc(meta.zh)}</div><h1>${esc(meta.zh)}（${esc(group.type)}）</h1><p class="muted">${esc(meta.desc)} 共收录 <strong>${group.rows.length}</strong> 个条目，点击任意图卡查看版式结构与字段拆解。</p><div class="masonry">${cards}</div></main>${FOOT_HTML}</div></body></html>`;
  const dir = path.join(ROOT, 'categories', cs);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  generatedCategories++;
}

const byCountry = new Map();
for (const row of data) {
  if (!row.country || row.country === 'Global / Multi-Region' || row.country === 'Unclassified') continue;
  const cs = catSlug(row.country);
  if (!cs) continue;
  if (!byCountry.has(cs)) byCountry.set(cs, { country: row.country, rows: [] });
  byCountry.get(cs).rows.push(row);
}

let generatedCountries = 0;
const countryUrls = [];
const countryNavLinks = [];
for (const [cs, group] of [...byCountry.entries()].sort((a, b) => b[1].rows.length - a[1].rows.length)) {
  if (group.rows.length < 10) continue;
  const url = `${SITE}/countries/${cs}/`;
  countryUrls.push(url);
  countryNavLinks.push(`<a href="/countries/${cs}/">${esc(group.country)}（${group.rows.length}）</a>`);
  const desc = `汇总 ${group.country} 地区共 ${group.rows.length} 个文件模板条目，涵盖驾照、护照、ID 卡、银行账单与水电账单版式结构与字段解析。`;
  const schemas = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${group.country} 文件模板目录`, description: desc, url, inLanguage: 'zh-CN' },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: group.country, item: url }
    ] }
  ];
  const cards = group.rows.map(r => `<a class="pin" href="/resources/${encodeURIComponent(r.seoSlug)}/"><div class="pin-media">${r.image ? `<img loading="lazy" decoding="async" ${webpSize(r.image)} src="/assets/images/${encodeURIComponent(r.image)}" alt="${esc(r.title)}">` : ''}<span class="pin-badge">${esc(r.format || r.documentType)}</span></div><div class="pin-body"><h3>${esc(r.title)}</h3><div class="pin-meta"><span>${esc(r.documentType)}</span><span>查看解析 →</span></div></div></a>`).join('');
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(group.country)} 文档版式图集｜共 ${group.rows.length} 个条目 · KYCHelp</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="${SITE_NAME}"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(group.country)} 文档版式图集｜KYCHelp"><meta property="og:description" content="${esc(desc)}"><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${JSON.stringify(schemas).replace(/</g, '\\u003c')}</script></head><body><div id="app">${NAV_HTML}<main class="page wrap"><div class="crumb"><a href="/">首页</a> / ${esc(group.country)}</div><h1>${esc(group.country)} 文档版式图集</h1><p class="muted">${esc(desc)}</p><div class="masonry">${cards}</div></main>${FOOT_HTML}</div></body></html>`;
  const dir = path.join(ROOT, 'countries', cs);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  generatedCountries++;
}

let generated = 0;
for (const row of data) {
  const dir = path.join(ROOT, 'resources', row.seoSlug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(row));
  generated++;
}

const firstImgRow = data.find(r => r.image);
const homeOgImg = firstImgRow ? `${SITE}/assets/images/${encodeURIComponent(firstImgRow.image)}` : '';
const catChipsHtml = [...byCategory.entries()].map(([cs, g]) => `<a class="chip" href="/categories/${cs}/">${esc((CATEGORY_META[cs] || {}).zh || g.type)}（${g.rows.length}）</a>`).join('');
const countryChipsHtml = countryNavLinks.map(l => l.replace('<a ', '<a class="chip" ')).join('');
const featuredCardsHtml = data.filter(r => r.image).slice(0, 24).map(r => `<a class="pin" href="/resources/${encodeURIComponent(r.seoSlug)}/"><div class="pin-media"><img loading="lazy" decoding="async" ${webpSize(r.image)} src="/assets/images/${encodeURIComponent(r.image)}" alt="${esc(r.title)}"><span class="pin-badge">${esc(r.country)} · ${esc(r.format || r.documentType)}</span></div><div class="pin-body"><h3>${esc(r.title)}</h3><div class="pin-meta"><span>${esc(r.documentType)}</span><span>查看解析 →</span></div></div></a>`).join('');
const guidesDir = path.join(ROOT, 'guides');
const guideSlugs = fs.existsSync(guidesDir)
  ? fs.readdirSync(guidesDir).filter(d => fs.existsSync(path.join(guidesDir, d, 'index.html')))
  : [];
const guideUrls = guideSlugs.map(g => `${SITE}/guides/${encodeURIComponent(g)}/`);
const countryCount = new Set(data.map(x => x.country)).size;

const homeHtml = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="description" content="KYCHelp 全球文档版式视觉瀑布流图库，按国家/地区与文件类型展示驾照、护照、ID 卡、水电账单、银行对账单及企业资质原比例高清预览与字段拆解。"><link rel="canonical" href="${SITE}/"><meta property="og:type" content="website"><meta property="og:site_name" content="${SITE_NAME}"><meta property="og:title" content="KYCHelp 全球文档版式视觉瀑布流图库｜驾照、护照、ID卡与账单图谱"><meta property="og:description" content="以原比例瀑布流浏览全球文档版式、核心字段拆解与合规研究参考。"><meta property="og:url" content="${SITE}/">${homeOgImg ? `<meta property="og:image" content="${homeOgImg}">` : ''}<meta name="twitter:card" content="summary_large_image"><title>KYCHelp 全球文档版式视觉瀑布流图库｜驾照、护照、ID卡与账单图谱</title><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"${SITE_NAME}","url":"${SITE}/","description":"按国家/地区和文件类型检索全球文档版式视觉图库及结构解析。","inLanguage":"zh-CN","potentialAction":{"@type":"SearchAction","target":"${SITE}/#/resources/{search_term_string}","query-input":"required name=search_term_string"}}</script></head><body><div id="app">${NAV_HTML}<main><section class="hero"><div class="wrap hero-grid"><div><div class="eyebrow">VISUAL DOCUMENT WATERFALL GALLERY</div><h1>全球文档版式<br>视觉瀑布流图库</h1><p>以原比例瀑布流浏览全球驾照、护照、ID 卡、水电账单、银行对账单及企业资质高清缩略图与字段拆解。</p><div class="search"><input id="homeSearch" placeholder="搜索文档名称、国家或格式（如 Passport / PDF / Chase）"><button class="btn primary" onclick="goSearch()">立即检索</button></div><div class="quick">${catChipsHtml}</div></div><div class="hero-card"><div class="eyebrow">GALLERY METRICS</div><div class="stats"><div class="stat"><strong>${data.length.toLocaleString()}</strong><span>高清图谱</span></div><div class="stat"><strong>${countryCount}</strong><span>国家/地区</span></div><div class="stat"><strong>${byCategory.size}</strong><span>核心分类</span></div></div><p class="muted" style="margin-top:14px">原图比例瀑布流展示，支持实时检索与结构化字段拆解，适用于 UI 原型与 OCR 研究。</p></div></div></section><section class="section wrap"><div class="section-head"><div><h2>精选文档视觉瀑布流</h2><div class="muted">按原图比例交错排布，点击任意图卡查看完整结构解析</div></div><a class="btn" href="/#/resources">浏览全部 ${data.length} 张 →</a></div><div class="masonry">${featuredCardsHtml}</div></section>${countryChipsHtml ? `<section class="section wrap" style="padding-top:10px"><div class="section-head"><div><h2>按国家 / 地区浏览</h2><div class="muted">覆盖北美、欧洲、亚太等主要司法管辖区</div></div><a class="btn" href="/#/directory">全部分类目录 →</a></div><div class="quick">${countryChipsHtml}</div></section>` : ''}<section class="section wrap"><div class="section-head"><div><h2>技术规范与合规专题</h2><div class="muted">机读码校验、印前分辨率与账号风控核验机制</div></div></div><div class="guide-grid"><a class="guide-card" href="/guides/icao-9303-mrz-validator/"><div><div class="tag">TECHNICAL SPEC</div><h3>ICAO 9303 护照 MRZ 校验算法与在线工具</h3><p class="muted">TD3/TD1 机读区 7-3-1 模 10 校验规则与零依赖 JS 实现。</p></div><span class="meta">阅读专题 →</span></a><a class="guide-card" href="/guides/document-dpi-and-font-specs/"><div><div class="tag">LAYOUT REFERENCE</div><h3>ISO 7810 证件与 A4 300/600 DPI 像素规范</h3><p class="muted">CR80 卡片、护照页与对账单物理尺寸及 OCR-B 字体标准。</p></div><span class="meta">阅读专题 →</span></a><a class="guide-card" href="/guides/claude-code-compliance-guide/"><div><div class="tag">COMPLIANCE GUIDE</div><h3>Claude Code 合规使用与 Persona 核验机制</h3><p class="muted">三层 KYC 核验架构解析、风控触发原因与正规应对路径。</p></div><span class="meta">阅读专题 →</span></a></div></section></main>${FOOT_HTML}</div><script src="/app.js" defer></script></body></html>`;
fs.writeFileSync(path.join(ROOT, 'index.html'), homeHtml);

const searchIndex = data.map(r => ({
  id: r.id, title: r.title, country: r.country, documentType: r.documentType,
  format: r.format || '', image: r.image || '', seoSlug: r.seoSlug
}));
fs.writeFileSync(path.join(ROOT, 'search-index.json'), JSON.stringify(searchIndex));

const buildDate = new Date().toISOString().slice(0, 10);
const urlEntries = [
  ...data.map(row => ({ loc: `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`, changefreq: 'monthly', priority: '0.6' })),
  ...guideUrls.map(loc => ({ loc, changefreq: 'weekly', priority: '0.8' })),
  { loc: `${SITE}/`, changefreq: 'daily', priority: '1.0' },
  ...categoryUrls.map(loc => ({ loc, changefreq: 'weekly', priority: '0.4' })),
  ...countryUrls.map(loc => ({ loc, changefreq: 'weekly', priority: '0.4' }))
];
const urls = urlEntries.map(u => u.loc);
const urlsetBody = urlEntries.map(u => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${buildDate}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n');
const directSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsetBody}\n</urlset>\n`;
const pageXml = directSitemapXml;
const imageRows = data.filter(row => row.image);
const imageXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${imageRows.map(row => {
  const pageUrl = `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`;
  const imageUrl = `${SITE}/assets/images/${encodeURIComponent(row.image)}`;
  const caption = (row.summary || `${row.title}（${row.country} · ${row.format || row.documentType} 版式预览图）`).slice(0, 200);
  return `  <url><loc>${esc(pageUrl)}</loc><lastmod>${buildDate}</lastmod><image:image><image:loc>${esc(imageUrl)}</image:loc><image:title>${esc(row.title)}</image:title><image:caption>${esc(caption)}</image:caption></image:image></url>`;
}).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, 'pages-sitemap.xml'), pageXml);
fs.writeFileSync(path.join(ROOT, 'images-sitemap.xml'), imageXml);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), directSitemapXml);
fs.writeFileSync(path.join(ROOT, 'sitemap.txt'), urls.join('\n') + '\n');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\nSitemap: ${SITE}/sitemap.txt\n`);
fs.writeFileSync(path.join(ROOT, 'data.json'), JSON.stringify(data));
console.log(JSON.stringify({ generatedPages: generated, generatedCategories, generatedCountries, searchIndexKB: Math.round(fs.statSync(path.join(ROOT, 'search-index.json')).size / 1024), pageUrls: urls.length, imageUrls: imageRows.length, sitemaps: ['sitemap.xml', 'sitemap.txt', 'pages-sitemap.xml', 'images-sitemap.xml'], robots: 'robots.txt' }));
