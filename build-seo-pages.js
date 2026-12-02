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

  const relatedHtml = related.length ? `<section class="related-section">
    <h2>相关资源推荐</h2>
    <div class="grid">${related.map(x => `<a class="card" href="/resources/${encodeURIComponent(x.seoSlug)}/"><div class="thumb">${x.image ? `<img loading="lazy" src="/assets/images/${encodeURIComponent(x.image)}" alt="${esc(x.title)}">` : ''}</div><div class="card-body"><div class="tag">${esc(x.country)} · ${esc(x.documentType)}</div><h3>${esc(x.title)}</h3><div class="meta">查看详情 →</div></div></a>`).join('')}</div>
    <p class="muted" style="margin-top:14px">延伸阅读：<a href="/guides/claude-code-compliance-guide/" style="color:var(--brand);text-decoration:underline">Claude Code 合规使用与 Persona 身份核验机制完整指南</a></p>
  </section>` : '';

  return articleHtml + relatedHtml;
}

function page(row) {
  const url = `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`;
  const image = row.image ? `${SITE}/assets/images/${encodeURIComponent(row.image)}` : '';
  const description = row.summary || `${row.title}｜${row.country} · ${row.documentType}。查看 Filzra 全球文件模板资源目录中的条目信息与${image ? '预览图' : '分类信息'}；涵盖驾照、护照、ID 卡、账单及证明文件等资源。购买、会员与下载请前往 Filzra 官方网站。`;
  const related = pickRelated(row);
  const schemas = [
    {
      '@context': 'https://schema.org', '@type': 'WebPage',
      name: row.title, description, url, inLanguage: 'zh-CN',
      ...(image ? { image } : {})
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
      ...(image ? { image } : {}),
      publisher: { '@type': 'Organization', name: 'Filzra 全球文件模板资源库', url: 'https://www.filzra.com/' }
    });
  }
  const nav = `<div class="topbar"><div class="wrap"><span>全球文件模板资源库</span><span>静态浏览版 · 购买与注册使用 Filzra 官方站</span></div></div><header class="header"><div class="wrap nav"><a class="logo" href="/#/">Filzra</a><nav class="menu"><a href="/#/">首页</a><a href="/#/resources">资源库</a><a href="/#/directory">分类目录</a><a href="/#/tools">免费工具</a><a href="/#/services">服务</a><a href="/#/vip">VIP</a></nav><div class="actions"><a class="btn" href="https://www.filzra.com/wp-login.php">登录</a><a class="btn primary" href="https://www.filzra.com/wp-login.php?action=register">注册</a></div></div></header>`;
  const metaTag = row.format ? `${esc(row.country)} · ${esc(row.documentType)} · ${esc(row.format)}` : `${esc(row.country)} · ${esc(row.documentType)}`;
  const body = `${nav}<main class="page wrap"><div class="crumb"><a href="/">首页</a> / <a href="/#/resources">资源库</a> / ${esc(row.title)}</div><div class="detail"><div class="detail-img">${image ? `<img src="${image}" alt="${esc(row.title)}">` : ''}</div><div><div class="tag">${metaTag}</div><h1>${esc(row.title)}</h1><p class="muted">${esc(description)}</p><div class="notice">下载、购买、注册和登录请前往 Filzra 官方站完成；本站内容仅作版式与信息架构研究，严禁用于真实身份或地址核验。</div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn primary" href="https://www.filzra.com/resources/${encodeURIComponent(row.id)}">前往官方资源页</a><a class="btn" href="https://www.filzra.com/wp-login.php">登录 / 注册</a><a class="btn gold" href="https://www.filzra.com/vip/">升级 VIP</a></div></div></div>${renderArticleSection(row, related)}</main>`;
  const title = `${row.title}｜${row.country} ${row.documentType}模板 · Filzra资源库`;
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(title)}</title><meta name="description" content="${esc(description.slice(0, 300))}"><link rel="canonical" href="${url}"><meta property="og:type" content="${row.article ? 'article' : 'website'}"><meta property="og:site_name" content="Filzra 全球文件模板资源库"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description.slice(0, 300))}">${image ? `<meta property="og:image" content="${image}">` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}"><link rel="stylesheet" href="/styles.css"><script type="application/ld+json">${JSON.stringify(schemas).replace(/</g, '\\u003c')}</script></head><body><div id="app">${body}<footer class="footer"><div class="wrap"><small>© 2026 Filzra Resource · 静态浏览版 · 购买和注册请前往 www.filzra.com</small></div></footer></div><script src="/app.js" defer></script></body></html>`;
}

let generated = 0;
for (const row of data) {
  const dir = path.join(ROOT, 'resources', row.seoSlug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(row));
  generated++;
}

const buildDate = new Date().toISOString().slice(0, 10);
const urls = [
  `${SITE}/`,
  `${SITE}/guides/claude-code-compliance-guide/`,
  ...data.map(row => `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`)
];
const pageXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${esc(url)}</loc><lastmod>${buildDate}</lastmod></url>`).join('\n')}\n</urlset>\n`;
const imageRows = data.filter(row => row.image);
const imageXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${imageRows.map(row => {
  const pageUrl = `${SITE}/resources/${encodeURIComponent(row.seoSlug)}/`;
  const imageUrl = `${SITE}/assets/images/${encodeURIComponent(row.image)}`;
  return `  <url><loc>${esc(pageUrl)}</loc><lastmod>${buildDate}</lastmod><image:image><image:loc>${esc(imageUrl)}</image:loc><image:title>${esc(row.title)}</image:title></image:image></url>`;
}).join('\n')}\n</urlset>\n`;
const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}/pages-sitemap.xml</loc><lastmod>${buildDate}</lastmod></sitemap>\n  <sitemap><loc>${SITE}/images-sitemap.xml</loc><lastmod>${buildDate}</lastmod></sitemap>\n</sitemapindex>\n`;
fs.writeFileSync(path.join(ROOT, 'pages-sitemap.xml'), pageXml);
fs.writeFileSync(path.join(ROOT, 'images-sitemap.xml'), imageXml);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapIndex);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'data.json'), JSON.stringify(data));
console.log(JSON.stringify({ generatedPages: generated, pageUrls: urls.length, imageUrls: imageRows.length, sitemapIndexEntries: 2, sitemaps: ['sitemap.xml', 'pages-sitemap.xml', 'images-sitemap.xml'], robots: 'robots.txt' }));
