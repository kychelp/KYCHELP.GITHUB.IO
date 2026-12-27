'use strict';

let data = [];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = id => data.find(x => x.seoSlug === id || x.id === id);
const slug = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-').replace(/^-|-$/g, '');
const image = r => r && (r.image ? '/assets/images/' + encodeURIComponent(r.image) : (r.remoteImage || ''));
const description = r => r.summary || `${r.title}｜${r.country} · ${r.documentType} 版式结构与字段参考条目。`;

function fmtBadge(fmt) {
  const f = String(fmt || '').toUpperCase();
  if (f.includes('PSD')) return '<span class="fmt-badge fmt-psd">PSD</span>';
  if (f.includes('PDF')) return '<span class="fmt-badge fmt-pdf">PDF</span>';
  if (f.includes('AI') || f.includes('EPS')) return '<span class="fmt-badge fmt-ai">AI</span>';
  if (f.includes('WORD') || f.includes('DOC')) return '<span class="fmt-badge fmt-word">WORD</span>';
  return `<span class="fmt-badge">${esc(f.slice(0, 6) || 'DOC')}</span>`;
}

function nav(active = '') {
  return `<header class="header"><div class="wrap nav"><a class="logo" href="/"><img src="/favicon.svg" width="28" height="28" alt="KYCHelp Logo"><span>KYCHelp</span></a><nav class="menu" aria-label="主导航"><a class="${active === 'home' ? 'active' : ''}" href="/">首页</a><a class="${active === 'resources' ? 'active' : ''}" href="/#/resources">资源库</a><a class="${active === 'directory' ? 'active' : ''}" href="/#/directory">分类目录</a><a href="/guides/icao-9303-mrz-validator/">MRZ 校验</a><a href="/guides/document-dpi-and-font-specs/">DPI 规范</a><a href="/about/">项目说明</a></nav><form class="nav-search" role="search" onsubmit="event.preventDefault();goSearch();"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="homeSearch" type="search" placeholder="搜索国家、文档或格式（按 / 聚焦）" aria-label="搜索文档版式"></form><div class="actions"><a class="btn primary" href="/go/?type=home" rel="nofollow">源文件入口</a><button class="menu-toggle" type="button" aria-label="展开导航菜单" onclick="document.getElementById('mobileDrawer').classList.toggle('open')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></div><div id="mobileDrawer" class="mobile-drawer"><div class="mobile-drawer-links"><a href="/">首页图库</a><a href="/#/resources">全部资源库</a><a href="/#/directory">国家与分类</a><a href="/guides/icao-9303-mrz-validator/">MRZ 校验</a><a href="/guides/document-dpi-and-font-specs/">DPI 规范</a><a href="/about/">项目说明</a></div></div></header>`;
}

function foot() {
  return `<footer class="footer"><div class="wrap footgrid"><div><a class="logo" href="/"><img src="/favicon.svg" width="26" height="26" alt="KYCHelp Logo"><span>KYCHelp</span></a><p>全球文档版式与合规结构研究库，汇总多国证件、水电账单与银行对账单的字段布局、OCR 参考与非生产 UI 原型规范。</p></div><div><h3>核心文档分类</h3><a href="/categories/proof-of-address/">水电账单与地址证明</a><a href="/categories/driver-license/">驾照模板</a><a href="/categories/passport/">护照模板</a><a href="/categories/identity-document/">ID 卡与身份证</a><a href="/categories/financial-document/">银行账单与信用卡</a></div><div><h3>技术专题与规范</h3><a href="/guides/icao-9303-mrz-validator/">ICAO 9303 MRZ 校验</a><a href="/guides/document-dpi-and-font-specs/">ISO 7810 DPI 与字体规范</a><a href="/guides/claude-code-compliance-guide/">Claude Code 合规与核验指南</a><a href="/about/">目录用途与限制</a></div><div><h3>外部归属与索引</h3><a href="https://www.filzra.com/" rel="noopener">官方源文件目录</a><a href="/license/">图片许可说明</a><a href="/sitemap-index.xml">站点地图索引 (XML)</a><a href="/sitemap.xml">全站地图 (XML)</a><a href="/atom.xml">Atom 订阅源</a></div></div><div class="wrap"><small>© 2026 KYCHelp · 静态版式与信息架构研究目录 · 预览非有效凭证，严禁用于真实身份或地址核验</small></div></footer>`;
}

function card(r) {
  const title = r.displayTitle || r.title;
  const cZh = r.countryZh || r.country;
  const dZh = r.docTypeZh || r.documentType;
  return `<a class="pin" href="/resources/${encodeURIComponent(r.seoSlug || r.id)}/" title="${esc(title)}"><div class="pin-media">${image(r) ? `<img loading="lazy" decoding="async" width="320" height="220" src="${image(r)}" alt="${esc(title)} - ${esc(cZh)} ${esc(r.format || dZh)} 版式预览图">` : ''}${fmtBadge(r.format)}</div><div class="pin-caption"><h3>${esc(title)}</h3><div class="pin-meta"><span>${esc(cZh)}</span><span>${esc(dZh)}</span></div></div></a>`;
}

function resources(filter = '') {
  const q = filter.toLowerCase();
  const list = data.filter(r => ((r.displayTitle || '') + ' ' + r.title + ' ' + r.country + ' ' + (r.countryZh || '') + ' ' + r.documentType + ' ' + (r.docTypeZh || '') + ' ' + (r.format || '')).toLowerCase().includes(q));
  const clearBtn = filter ? `<button class="btn" type="button" onclick="location.href='/#/resources'">清空筛选 ×</button>` : '';
  return nav('resources') + `<main class="page wrap"><div class="crumb"><a href="/">首页</a> / <span>图库瀑布流</span></div><div class="hub-head"><h1>全站文档版式图库 <span class="gallery-count">${list.length} 套</span></h1><p>按实时关键词筛选全球证件、水电账单与银行对账单版式，点击卡片进入完整字段拆解。</p></div><div class="filters"><input id="resourceSearch" value="${esc(filter)}" placeholder="输入国家、银行或格式实时过滤（如 日本 / Chase / PSD）" oninput="filterResources(this.value)">${clearBtn}</div><div id="resourceGrid" class="masonry">${list.slice(0, 120).map(card).join('')}</div></main>` + foot();
}

function directory() {
  const countries = [...new Set(data.map(x => x.country))].sort();
  const types = [...new Set(data.map(x => x.documentType))].sort();
  return nav('directory') + `<main class="page wrap"><div class="crumb"><a href="/">首页</a> / <span>分类目录</span></div><div class="hub-head"><h1>全球国家与文档分类目录</h1><p>共收录 ${countries.length} 个国家/地区、${types.length} 大文档类别，点击任意条目直达对应图集。</p></div><h2 style="margin:24px 0 12px;font-size:19px">按文档类型浏览</h2><div class="list">${types.map(t => `<a href="/#/type/${encodeURIComponent(t)}"><strong>${esc(t)}</strong><span>${data.filter(x => x.documentType === t).length} 套</span></a>`).join('')}</div><h2 style="margin:28px 0 12px;font-size:19px">按国家 / 地区浏览</h2><div class="list">${countries.map(c => `<a href="/#/country/${encodeURIComponent(c)}"><strong>${esc(c)}</strong><span>${data.filter(x => x.country === c).length} 套</span></a>`).join('')}</div></main>` + foot();
}

function detail(r) {
  return nav() + `<main class="page wrap"><div class="crumb"><a href="/">首页</a> / <a href="/#/resources">资源库</a> / <span>${esc(r.title)}</span></div><div class="detail"><figure class="detail-img">${image(r) ? `<img src="${image(r)}" alt="${esc(r.title)}" onclick="openLightbox(this.src,this.alt)">` : ''}</figure><div class="detail-info"><h1>${esc(r.title)}</h1><p class="detail-desc">${esc(description(r))}</p><div class="specs-grid"><div class="spec-cell"><span>国家 / 地区</span><strong>${esc(r.country)}</strong></div><div class="spec-cell"><span>文档类别</span><strong>${esc(r.documentType)}</strong></div><div class="spec-cell"><span>模板格式</span><strong>${esc(r.format || '通用版式')}</strong></div><div class="spec-cell"><span>用途边界</span><strong>非生产版式研究</strong></div></div><div class="notice">本站内容仅作版式与信息架构研究，严禁用于真实身份或地址核验。</div><div class="detail-cta"><a class="btn primary" href="/go/?type=resource&id=${encodeURIComponent(r.id)}" rel="nofollow">获取高清源文件</a><a class="btn" href="/#/resources">返回资源库</a></div></div></div></main>` + foot();
}

function simple(title, body) {
  return nav() + `<main class="page wrap"><div class="crumb"><a href="/">首页</a> / <span>${esc(title)}</span></div><div class="seo-article"><h1>${esc(title)}</h1><p>${esc(body)}</p><p><a class="btn primary" href="/go/?type=home" rel="nofollow">前往外部源文件目录</a></p></div></main>` + foot();
}

function render() {
  const pathParts = location.pathname.split('/');
  const pathResource = pathParts[1] === 'resources' ? pathParts[2] : '';
  if (!location.hash && !pathResource) return;
  const routeHash = location.hash || (pathResource ? '#/resource/' + pathResource : '');
  const p = routeHash.replace(/^#\/?/, '').split('/');
  const route = p[0] || '';
  let html;
  if (!route) { location.href = '/'; return; }
  else if (route === 'resources') {
    let q = p.slice(1).join('/');
    try { q = decodeURIComponent(q); } catch (_) {}
    html = resources(q);
  } else if (route === 'directory') html = directory();
  else if (route === 'resource') {
    const r = byId(decodeURIComponent(p[1] || ''));
    html = r ? detail(r) : simple('条目不存在', '请返回资源库重新选择。');
  } else if (route === 'category' || route === 'country' || route === 'type') {
    let val = p.slice(1).join('/');
    try { val = decodeURIComponent(val); } catch (_) {}
    const list = route === 'country'
      ? data.filter(r => r.country === val)
      : route === 'type'
        ? data.filter(r => r.documentType === val)
        : data.filter(r => slug(r.documentType).includes(slug(val)) || slug(r.title).includes(slug(val)));
    html = nav('directory') + `<main class="page wrap"><div class="crumb"><a href="/">首页</a> / <a href="/#/directory">分类目录</a> / <span>${esc(val)}</span></div><div class="hub-head"><h1>${esc(val)} <span class="gallery-count">${list.length} 套</span></h1><p>点击任意预览图进入完整字段拆解与官方规范校准页。</p></div><div class="masonry">${list.slice(0, 120).map(card).join('')}</div></main>` + foot();
  } else html = simple('目录说明', '如需查看外部源文件目录或扩展工具，请通过中转提示页前往。');
  document.getElementById('app').innerHTML = html;
  window.scrollTo(0, 0);
}

window.goSearch = function () {
  const el = document.getElementById('homeSearch');
  const q = (el ? el.value : '').trim();
  location.href = '/#/resources/' + (q ? encodeURIComponent(q) : '');
};
window.filterResources = function (q) {
  const ql = String(q || '').toLowerCase();
  const list = data.filter(r => ((r.displayTitle || '') + ' ' + r.title + ' ' + r.country + ' ' + (r.countryZh || '') + ' ' + r.documentType + ' ' + (r.docTypeZh || '') + ' ' + (r.format || '')).toLowerCase().includes(ql));
  const grid = document.getElementById('resourceGrid');
  if (grid) grid.innerHTML = list.slice(0, 120).map(card).join('');
};

fetch('/search-index.json').then(r => r.json()).then(x => { data = x; render(); });
window.addEventListener('hashchange', render);
