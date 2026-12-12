const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, 'data.json');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

const EXTRA_COUNTRY_RULES = [
  [/\b(Citi\s?Bank|Cash\s?App|Experian|Farmers\s?Insurance|General\s?Electric|FaZe|Foreman|PayPal|Stripe|Mercury|Square|Venmo|Walmart|Target|Costco|T-?Mobile|Sprint)\b|北美|花旗/i, 'United States'],
  [/\b(Revolut|Monzo|Vodafone|Tesco|Sainsbury|Argos|BT\s?Broadband)\b/i, 'United Kingdom'],
  [/\b(EurAsEC)\b|欧亚经济/i, 'Russia'],
  [/\b(Bayer|DHL|Siemens|Bosch|BMW)\b/i, 'Germany']
];

function extractVariantTag(title) {
  const tags = [];
  const v = title.match(/\b(V\d+(?:-\d+)?|New|新版|最新版|打印版|英文版|中文版|双面|正反面)\b/gi);
  if (v) tags.push(...new Set(v.map(x => x.trim())));
  return tags;
}

let countryFixed = 0;
let variantEnriched = 0;

for (const row of data) {
  if (row.country === 'Global / Multi-Region') {
    const text = `${row.title} ${row.id}`;
    for (const [re, name] of EXTRA_COUNTRY_RULES) {
      if (re.test(text)) {
        row.country = name;
        countryFixed++;
        break;
      }
    }
  }

  const variants = extractVariantTag(row.title);
  if (variants.length && row.article && Array.isArray(row.article.intro)) {
    const note = `版本与格式特征：当前条目标注为「${variants.join(' / ')}」（${row.format || row.documentType} 格式），主要用于区分同一模板体系下不同年份改版、视觉底纹或文件格式（如可编辑图层 PSD 与排版流式 Word/PDF）之间的版面差异，便于对照历史版本与多格式适配。`;
    if (!row.article.intro.some(p => p.startsWith('版本与格式特征：'))) {
      row.article.intro.push(note);
      variantEnriched++;
    }
  }
}

fs.writeFileSync(DATA_PATH, JSON.stringify(data));
const remainingGlobal = data.filter(r => r.country === 'Global / Multi-Region').length;
console.log(JSON.stringify({ total: data.length, countryFixed, variantEnriched, remainingGlobal }));
