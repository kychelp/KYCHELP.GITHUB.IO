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
    <h2>相关资源推荐</h2>
    <div class="grid">${related.map(x => `<a class="card" href="/resources/${encodeURIComponent(x.seoSlug)}/"><div class="thumb">${x.image ? `<img loading="lazy" decoding="async" width="320" height="220" src="/assets/images/${encodeURIComponent(x.image)}" alt="${esc(x.title)}">` : ''}</div><div class="card-body"><div class="tag">${esc(x.country)} · ${esc(x.documentType)}</div><h3>${esc(x.title)}</h3><div class="meta">查看详情 →</div></div></a>`).join('')}</div>
    <p class="muted" style="margin-top:14px">延伸阅读：${extraGuides.join(' · ')}</p>
  </section>` : '';

  return articleHtml + relatedHtml;
}

function page(row) {
  const url = `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`;
  const image = row.image ? `${SITE}/assets/images/${encodeURIComponent(row.image)}` : '';
  const altText = `${row.title}（${row.country} · ${row.format || row.documentType} 版式预览图）`;
  const imgObj = image ? (() => { const d = webpDims(row.image); return { '@type': 'ImageObject', url: image, width: d.w, height: d.h, caption: altText }; })() : null;
  const description = row.summary || `${row.title}｜${row.country} · ${row.documentType}。查看 Filzra 全球文件模板资源目录中的条目信息与${image ? '预览图' : '分类信息'}；涵盖驾照、护照、ID 卡、账单及证明文件等资源。购买、会员与下载请前往 Filzra 官方网站。`;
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
        { '@type': 'ListItem', position: 2, name: row.documentType, item: `${SITE}/#/type/${encodeURIComponent(row.documentType)}` },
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
      publisher: { '@type': 'Organization', name: 'Filzra 全球文件模板资源库', url: 'https://www.filzra.com/' }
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
  const nav = `<div class="topbar"><div class="wrap"><span>全球文件模板资源库</span><span>静态浏览版 · 购买与注册使用 Filzra 官方站</span></div></div><header class="header"><div class="wrap nav"><a class="logo" href="/#/">Filzra</a><nav class="menu"><a href="/#/">首页</a><a href="/#/resources">资源库</a><a href="/#/directory">分类目录</a><a href="/#/tools">免费工具</a><a href="/#/services">服务</a><a href="/#/vip">VIP</a></nav><div class="actions"><a class="btn" href="https://www.filzra.com/wp-login.php">登录</a><a class="btn primary" href="https://www.filzra.com/wp-login.php?action=register">注册</a></div></div></header>`;
  const metaTag = row.format ? `${esc(row.country)} · ${esc(row.documentType)} · ${esc(row.format)}` : `${esc(row.country)} · ${esc(row.documentType)}`;
  const body = `${nav}<main class="page wrap"><div class="crumb"><a href="/">首页</a> / <a href="/#/resources">资源库</a> / ${esc(row.title)}</div><div class="detail"><div class="detail-img">${image ? `<img fetchpriority="high" decoding="async" ${webpSize(row.image)} style="height:auto" src="${image}" alt="${esc(altText)}">` : ''}</div><div><div class="tag">${metaTag}</div><h1>${esc(row.title)}</h1><p class="muted">${esc(description)}</p><div class="notice">下载、购买、注册和登录请前往 Filzra 官方站完成；本站内容仅作版式与信息架构研究，严禁用于真实身份或地址核验。</div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn primary" href="https://www.filzra.com/resources/${encodeURIComponent(row.id)}">前往官方资源页</a><a class="btn" href="https://www.filzra.com/wp-login.php">登录 / 注册</a><a class="btn gold" href="https://www.filzra.com/vip/">升级 VIP</a></div></div></div>${renderArticleSection(row, related)}</main>`;
  const title = `${row.title}｜${row.country} ${row.documentType}模板 · Filzra资源库`;
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(title)}</title><meta name="description" content="${esc(description.slice(0, 300))}"><link rel="canonical" href="${url}"><meta property="og:type" content="${row.article ? 'article' : 'website'}"><meta property="og:site_name" content="Filzra 全球文件模板资源库"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description.slice(0, 300))}">${image ? `<meta property="og:image" content="${image}"><meta property="og:image:alt" content="${esc(altText)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${esc(altText)}">` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}"><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${JSON.stringify(schemas).replace(/</g, '\\u003c')}</script></head><body><div id="app">${body}<footer class="footer"><div class="wrap"><small>© 2026 Filzra Resource · 静态浏览版 · 购买和注册请前往 www.filzra.com</small></div></footer></div></body></html>`;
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
  const nav = `<div class="topbar"><div class="wrap"><span>全球文件模板资源库</span><span>静态浏览版 · 购买与注册使用 Filzra 官方站</span></div></div><header class="header"><div class="wrap nav"><a class="logo" href="/#/">Filzra</a><nav class="menu"><a href="/#/">首页</a><a href="/#/resources">资源库</a><a href="/#/directory">分类目录</a><a href="/#/tools">免费工具</a><a href="/#/services">服务</a><a href="/#/vip">VIP</a></nav><div class="actions"><a class="btn" href="https://www.filzra.com/wp-login.php">登录</a><a class="btn primary" href="https://www.filzra.com/wp-login.php?action=register">注册</a></div></div></header>`;
  const cards = group.rows.map(r => `<a class="card" href="/resources/${encodeURIComponent(r.seoSlug)}/"><div class="thumb">${r.image ? `<img loading="lazy" decoding="async" width="320" height="220" src="/assets/images/${encodeURIComponent(r.image)}" alt="${esc(r.title)}">` : ''}</div><div class="card-body"><div class="tag">${esc(r.country)} · ${esc(r.format || r.documentType)}</div><h3>${esc(r.title)}</h3><div class="meta">查看详情 →</div></div></a>`).join('');
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(meta.zh)}（${esc(group.type)}）｜共 ${group.rows.length} 个模板 · Filzra资源库</title><meta name="description" content="${esc(meta.desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Filzra 全球文件模板资源库"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(meta.zh)}｜Filzra资源库"><meta property="og:description" content="${esc(meta.desc)}"><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${JSON.stringify(schemas).replace(/</g, '\\u003c')}</script></head><body><div id="app">${nav}<main class="page wrap"><div class="crumb"><a href="/">首页</a> / ${esc(meta.zh)}</div><h1>${esc(meta.zh)}（${esc(group.type)}）</h1><p class="muted">${esc(meta.desc)} 共收录 <strong>${group.rows.length}</strong> 个条目，点击任意条目查看版式结构与字段拆解。</p><div class="grid">${cards}</div></main><footer class="footer"><div class="wrap"><small>© 2026 Filzra Resource · 静态浏览版 · 购买和注册请前往 www.filzra.com</small></div></footer></div></body></html>`;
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
  const nav = `<div class="topbar"><div class="wrap"><span>全球文件模板资源库</span><span>静态浏览版 · 购买与注册使用 Filzra 官方站</span></div></div><header class="header"><div class="wrap nav"><a class="logo" href="/#/">Filzra</a><nav class="menu"><a href="/#/">首页</a><a href="/#/resources">资源库</a><a href="/#/directory">分类目录</a><a href="/#/tools">免费工具</a><a href="/#/services">服务</a><a href="/#/vip">VIP</a></nav><div class="actions"><a class="btn" href="https://www.filzra.com/wp-login.php">登录</a><a class="btn primary" href="https://www.filzra.com/wp-login.php?action=register">注册</a></div></div></header>`;
  const cards = group.rows.map(r => `<a class="card" href="/resources/${encodeURIComponent(r.seoSlug)}/"><div class="thumb">${r.image ? `<img loading="lazy" decoding="async" width="320" height="220" src="/assets/images/${encodeURIComponent(r.image)}" alt="${esc(r.title)}">` : ''}</div><div class="card-body"><div class="tag">${esc(r.documentType)} · ${esc(r.format || '')}</div><h3>${esc(r.title)}</h3><div class="meta">查看详情 →</div></div></a>`).join('');
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(group.country)} 文件模板目录｜共 ${group.rows.length} 个模板 · Filzra资源库</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Filzra 全球文件模板资源库"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(group.country)} 文件模板目录｜Filzra资源库"><meta property="og:description" content="${esc(desc)}"><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${JSON.stringify(schemas).replace(/</g, '\\u003c')}</script></head><body><div id="app">${nav}<main class="page wrap"><div class="crumb"><a href="/">首页</a> / ${esc(group.country)}</div><h1>${esc(group.country)} 文件模板目录</h1><p class="muted">${esc(desc)}</p><div class="grid">${cards}</div></main><footer class="footer"><div class="wrap"><small>© 2026 Filzra Resource · 静态浏览版 · 购买和注册请前往 www.filzra.com</small></div></footer></div></body></html>`;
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
const catLinksHtml = [...byCategory.entries()].map(([cs, g]) => `<a href="/categories/${cs}/">${esc((CATEGORY_META[cs] || {}).zh || g.type)}（${g.rows.length}）</a>`).join(' · ');
const featuredHtml = data.slice(0, 12).map(r => `<li><a href="/resources/${encodeURIComponent(r.seoSlug)}/">${esc(r.title)}</a>（${esc(r.country)} · ${esc(r.format || r.documentType)}）</li>`).join('');
const guidesDir = path.join(ROOT, 'guides');
const guideSlugs = fs.existsSync(guidesDir)
  ? fs.readdirSync(guidesDir).filter(d => fs.existsSync(path.join(guidesDir, d, 'index.html')))
  : [];
const guideUrls = guideSlugs.map(g => `${SITE}/guides/${encodeURIComponent(g)}/`);
const guideLinksHtml = guideSlugs.map(g => `<a href="/guides/${encodeURIComponent(g)}/">${esc(g)}</a>`).join(' · ');

const homeHtml = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="description" content="Filzra 全球文件模板资源库，检索全球国家和地区的驾照、护照、ID 卡、水电账单、银行账单及证明文件模板，提供 PSD、Word、PDF 等格式结构解析与预览。"><link rel="canonical" href="${SITE}/"><meta property="og:type" content="website"><meta property="og:site_name" content="Filzra 全球文件模板资源库"><meta property="og:title" content="Filzra 全球文件模板资源库｜驾照、护照、ID卡与账单模板"><meta property="og:description" content="按国家/地区和文件类型检索驾照、护照、ID 卡、账单及证明文件模板，查看结构解析与预览图。"><meta property="og:url" content="${SITE}/">${homeOgImg ? `<meta property="og:image" content="${homeOgImg}">` : ''}<meta name="twitter:card" content="summary_large_image"><title>Filzra 全球文件模板资源库｜驾照、护照、ID卡与账单模板</title><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Filzra 全球文件模板资源库","url":"${SITE}/","description":"按国家/地区和文件类型检索全球文件模板目录及结构解析。","inLanguage":"zh-CN","potentialAction":{"@type":"SearchAction","target":"${SITE}/#/resources/{search_term_string}","query-input":"required name=search_term_string"}}</script></head><body><div id="app"><main class="page wrap"><h1>全球文件模板资源检索平台</h1><p>Filzra 资源目录按国家/地区和文件类型整理驾照、ID 卡、护照、水电账单、银行账单、收入及存款证明等 ${data.length} 条模板结构解析，支持检索 PSD、Word、PDF 等格式条目并查看预览。</p><p>该静态目录用于浏览资源介绍、字段拆解与预览；登录、注册、购买、会员和下载请前往 <a href="https://www.filzra.com/">Filzra 官方网站</a>。</p><nav aria-label="主要资源分类">${catLinksHtml}</nav>${guideLinksHtml ? `<nav aria-label="技术与合规指南" style="margin-top:10px">专题指南：${guideLinksHtml}</nav>` : ''}${countryNavLinks.length ? `<nav aria-label="主要国家地区" style="margin-top:10px">${countryNavLinks.join(' · ')}</nav>` : ''}<section style="margin-top:20px"><h2>精选模板与结构解析</h2><ul>${featuredHtml}</ul></section></main></div><script src="/app.js" defer></script></body></html>`;
fs.writeFileSync(path.join(ROOT, 'index.html'), homeHtml);

const searchIndex = data.map(r => ({
  id: r.id, title: r.title, country: r.country, documentType: r.documentType,
  format: r.format || '', image: r.image || '', seoSlug: r.seoSlug
}));
fs.writeFileSync(path.join(ROOT, 'search-index.json'), JSON.stringify(searchIndex));

const buildDate = new Date().toISOString().slice(0, 10);
const urls = [
  `${SITE}/`,
  ...guideUrls,
  ...categoryUrls,
  ...countryUrls,
  ...data.map(row => `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`)
];
const pageXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${esc(url)}</loc><lastmod>${buildDate}</lastmod></url>`).join('\n')}\n</urlset>\n`;
const imageRows = data.filter(row => row.image);
const imageXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${imageRows.map(row => {
  const pageUrl = `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`;
  const imageUrl = `${SITE}/assets/images/${encodeURIComponent(row.image)}`;
  const caption = (row.summary || `${row.title}（${row.country} · ${row.format || row.documentType} 版式预览图）`).slice(0, 200);
  return `  <url><loc>${esc(pageUrl)}</loc><lastmod>${buildDate}</lastmod><image:image><image:loc>${esc(imageUrl)}</image:loc><image:title>${esc(row.title)}</image:title><image:caption>${esc(caption)}</image:caption></image:image></url>`;
}).join('\n')}\n</urlset>\n`;
const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}/pages-sitemap.xml</loc><lastmod>${buildDate}</lastmod></sitemap>\n  <sitemap><loc>${SITE}/images-sitemap.xml</loc><lastmod>${buildDate}</lastmod></sitemap>\n</sitemapindex>\n`;
fs.writeFileSync(path.join(ROOT, 'pages-sitemap.xml'), pageXml);
fs.writeFileSync(path.join(ROOT, 'images-sitemap.xml'), imageXml);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapIndex);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'data.json'), JSON.stringify(data));
console.log(JSON.stringify({ generatedPages: generated, generatedCategories, generatedCountries, searchIndexKB: Math.round(fs.statSync(path.join(ROOT, 'search-index.json')).size / 1024), pageUrls: urls.length, imageUrls: imageRows.length, sitemapIndexEntries: 2, sitemaps: ['sitemap.xml', 'pages-sitemap.xml', 'images-sitemap.xml'], robots: 'robots.txt' }));
