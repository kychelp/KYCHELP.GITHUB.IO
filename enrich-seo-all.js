const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, 'data.json');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

const PILOT_IDS = new Set([
  'gf-buy-pipe-shopping-invoice-kyc-pdf',
  'america-usa-hawaii-dl-ps-psd-v2',
  'uk-england-dl-ps-psd-new',
  'america-usa-passport-template-ps-psd-v1-1',
  'canada-passport-psd-photoshop-ps-2013',
  'china-hongkong-id-ps-photoshop-psd',
  'american-express-delta-skymiles-card-ps-psd',
  'uk-clydesdale-bank-mastercard-ps-psd',
  'america-cox-com-paystub-template-pdf',
  'adidas-authorization-certificate-chinese-ps-psd-v2'
]);

const COUNTRY_RULES = [
  [/\b(USA|U\.S\.A|America|United States|California|Texas|Florida|New York|Hawaii|Nevada|Illinois|Washington|Georgia|Arizona|Ohio|Michigan|Pennsylvania|Virginia|Oregon|Colorado|IRS|AT&T|Verizon|Comcast|T-Mobile|Bank of America|Chase|Wells Fargo|Citibank|BB&T|Administaff)\b|美国/i, 'United States'],
  [/\b(UK|England|United Kingdom|Britain|British|London|Scotland|Wales|Barclays|HSBC UK|Lloyds|NatWest|Monzo|Revolut|DVLA|Clydesdale)\b|英国/i, 'United Kingdom'],
  [/\b(Canada|Canadian|Ontario|Quebec|Toronto|Vancouver|BMO|RBC|TD Bank|Scotiabank)\b|加拿大/i, 'Canada'],
  [/\b(Australia|Australian|Sydney|Melbourne|ANZ|CommBank|Westpac|NAB)\b|澳大利亚|澳洲/i, 'Australia'],
  [/\b(China|Chinese|Beijing|Shanghai|Shenzhen|Guangzhou|Hong\s?Kong|HK|Taiwan|Macau)\b|中国|香港|台湾|北京|上海/i, 'China'],
  [/\b(Germany|German|Deutschland|Berlin|Sparkasse|Deutsche Bank)\b|德国/i, 'Germany'],
  [/\b(France|French|Paris|BNP|Societe Generale)\b|法国/i, 'France'],
  [/\b(Italy|Italian|Rome|Milan|UniCredit)\b|意大利/i, 'Italy'],
  [/\b(Spain|Spanish|Madrid|Barcelona|Santander|BBVA)\b|西班牙/i, 'Spain'],
  [/\b(Japan|Japanese|Tokyo|Osaka)\b|日本/i, 'Japan'],
  [/\b(Korea|Korean|Seoul)\b|韩国/i, 'South Korea'],
  [/\b(Singapore|DBS|OCBC|UOB)\b|新加坡/i, 'Singapore'],
  [/\b(India|Indian|Mumbai|Delhi|HDFC|ICICI|SBI|Aadhaar|PAN)\b|印度/i, 'India'],
  [/\b(Indonesia|Indonesian|Jakarta|BCA|Mandiri)\b|印尼|印度尼西亚/i, 'Indonesia'],
  [/\b(Malaysia|Malaysian|Maybank|CIMB)\b|马来西亚/i, 'Malaysia'],
  [/\b(Thailand|Thai|Bangkok)\b|泰国/i, 'Thailand'],
  [/\b(Vietnam|Vietnamese|Hanoi)\b|越南/i, 'Vietnam'],
  [/\b(Philippines|Philippine|Manila)\b|菲律宾/i, 'Philippines'],
  [/\b(Russia|Russian|Moscow|Sberbank|Tinkoff)\b|俄罗斯/i, 'Russia'],
  [/\b(Ukraine|Ukrainian|Kyiv)\b|乌克兰/i, 'Ukraine'],
  [/\b(Poland|Polish|Warsaw)\b|波兰/i, 'Poland'],
  [/\b(Netherlands|Dutch|Amsterdam|ING)\b|荷兰/i, 'Netherlands'],
  [/\b(Belgium|Belgian|Brussels)\b|比利时/i, 'Belgium'],
  [/\b(Switzerland|Swiss|Zurich|UBS)\b|瑞士/i, 'Switzerland'],
  [/\b(Austria|Austrian|Vienna|Verbund|A1 Telekom)\b|奥地利/i, 'Austria'],
  [/\b(Sweden|Swedish|Stockholm)\b|瑞典/i, 'Sweden'],
  [/\b(Norway|Norwegian|Oslo)\b|挪威/i, 'Norway'],
  [/\b(Denmark|Danish|Copenhagen)\b|丹麦/i, 'Denmark'],
  [/\b(Finland|Finnish|Helsinki)\b|芬兰/i, 'Finland'],
  [/\b(Ireland|Irish|Dublin)\b|爱尔兰/i, 'Ireland'],
  [/\b(Portugal|Portuguese|Lisbon)\b|葡萄牙/i, 'Portugal'],
  [/\b(Greece|Greek|Athens)\b|希腊/i, 'Greece'],
  [/\b(Turkey|Turkish|Istanbul)\b|土耳其/i, 'Turkey'],
  [/\b(UAE|Dubai|Abu Dhabi|Emirates)\b|阿联酋|迪拜/i, 'United Arab Emirates'],
  [/\b(Saudi|Riyadh)\b|沙特/i, 'Saudi Arabia'],
  [/\b(Brazil|Brazilian|Sao Paulo)\b|巴西/i, 'Brazil'],
  [/\b(Mexico|Mexican)\b|墨西哥/i, 'Mexico'],
  [/\b(Argentina|Argentine)\b|阿根廷/i, 'Argentina'],
  [/\b(Colombia|Colombian)\b|哥伦比亚/i, 'Colombia'],
  [/\b(Nigeria|Nigerian|Lagos|Capitec|Oceanic)\b|尼日利亚/i, 'Nigeria'],
  [/\b(South Africa|Johannesburg)\b|南非/i, 'South Africa'],
  [/\b(Kenya|Kenyan|Nairobi)\b|肯尼亚/i, 'Kenya'],
  [/\b(Egypt|Egyptian|Cairo)\b|埃及/i, 'Egypt'],
  [/\b(Morocco|Moroccan)\b|摩洛哥/i, 'Morocco'],
  [/\b(Tunisia|Tunisian)\b|突尼斯/i, 'Tunisia'],
  [/\b(Armenia|Armenian)\b|亚美尼亚/i, 'Armenia'],
  [/\b(Bulgaria|Bulgarian)\b|保加利亚/i, 'Bulgaria'],
  [/\b(Romania|Romanian)\b|罗马尼亚/i, 'Romania'],
  [/\b(Hungary|Hungarian)\b|匈牙利/i, 'Hungary'],
  [/\b(Czech|Czechia|Prague)\b|捷克/i, 'Czech Republic'],
  [/\b(Bangladesh|Dhaka)\b|孟加拉/i, 'Bangladesh'],
  [/\b(Pakistan|Pakistani)\b|巴基斯坦/i, 'Pakistan'],
  [/\b(New Zealand|Auckland)\b|新西兰/i, 'New Zealand'],
  [/\b(BVI|British Virgin Islands)\b|英属维尔京/i, 'British Virgin Islands'],
  [/\b(Cayman Islands)\b|开曼群岛/i, 'Cayman Islands']
];

function detectCountry(row) {
  if (row.country && row.country !== 'Unclassified') return row.country;
  const text = `${row.title} ${row.id}`;
  for (const [re, name] of COUNTRY_RULES) {
    if (re.test(text)) return name;
  }
  return 'Global / Multi-Region';
}

function detectFormat(title) {
  const formats = [];
  if (/\bpsd\b|\bphotoshop\b|\bps\b/i.test(title)) formats.push('PSD (Photoshop)');
  if (/\bpdf\b/i.test(title)) formats.push('PDF');
  if (/\bword\b|\bdocx?\b/i.test(title)) formats.push('Word (DOC/DOCX)');
  if (/\bai\b|illustrator/i.test(title)) formats.push('AI (Illustrator)');
  if (/software|acrobat|foxit|下载/i.test(title) && formats.length === 0) return 'Software / Tool';
  return formats.length ? formats.join(' / ') : 'PSD / PDF';
}

function detectSubType(row) {
  const t = `${row.title} ${row.id}`.toLowerCase();
  if (/paystub|工资|收入证明|salary|payroll|w-?2|1099/.test(t)) return 'paystub';
  if (/utility|electric|water|gas|power|phone|telecom|internet|话费|水电|燃气|能源|账单/.test(t) && !/bank|statement|银行/.test(t) && !/invoice|shopping|购物/.test(t)) return 'utility';
  if (/bank\s?statement|银行账单|对账单/.test(t) || row.documentType === 'Financial Document' && !/card|visa|mastercard|amex|信用卡/.test(t)) return 'bank_statement';
  if (/visa|mastercard|amex|american express|credit\s?card|debit\s?card|信用卡|银行卡/.test(t)) return 'card';
  if (/invoice|receipt|shopping|quotation|发票|收据|购物/.test(t)) return 'invoice';
  if (/passport|护照/.test(t) || row.documentType === 'Passport') return 'passport';
  if (/driver|driving|\bdl\b|驾照|驾驶证/.test(t) || row.documentType === 'Driver License') return 'dl';
  if (/id\s?card|identity|residence|身份证|居住证|ssn/.test(t) || row.documentType === 'Identity Document') return 'id_card';
  if (/company|business\s?licen|incorporation|certificate of registration|营业执照|公司注册|企业/.test(t)) return 'corporate';
  if (/authorization|授权书|授权证书/.test(t)) return 'authorization';
  if (/diploma|degree|bachelor|master|doctor|graduation|学位|毕业|职业资格|qualification/.test(t)) return 'diploma';
  if (/birth|marriage|death|出生|结婚|死亡/.test(t)) return 'civil';
  if (/offer\s?letter|工作邀请/.test(t)) return 'offer';
  if (/mockup|selfie|手持|样板/.test(t)) return 'mockup';
  if (/software|acrobat|illustrator|软件/.test(t) || row.documentType === 'Software') return 'software';
  return 'general';
}

function cleanSubject(title) {
  return String(title || '')
    .replace(/\s*(PS\/Photoshop\/PSD|PSD\/photoshop\/ps|PS\/PSD|PSD|PDF|Word|AI)\s*模板.*$/i, '')
    .replace(/模板.*$/i, '')
    .trim();
}

const BLUEPRINTS = {
  dl: (s, c, f) => ({
    label: '驾驶证 / 驾照',
    intro: [
      `「${s}」属于 ${c} 地区的驾驶证（Driver License）版式目录条目，收录格式为 ${f}。驾照类文档在欧美及亚太地区既是法定驾驶资格凭证，也常作为本地住址与年龄核验研究的核心样本。`,
      `在结构上，${c} 驾照版面通常由顶部签发机构标识、左侧人像与副像区、中右侧个人基本信息（姓名、出生日期、证件编号、有效期与准驾等级）以及背面机读条码（如 PDF417 或 1D 条码）组成，适合用于前端证件拍摄引导与 OCR 字段定位研究。`
    ],
    fields: [
      { name: '签发地区与证件头', desc: `标注 ${c} 对应交管部门名称及驾照类别标识。` },
      { name: '人像与光学防伪区', desc: '包含主证件照、半透明副像（Ghost Photo）及底纹防伪图案位置。' },
      { name: '证件号与有效期组', desc: '展示唯一驾照编号（DL No.）、出生日期（DOB）、签发日（ISS）与失效日（EXP）。' },
      { name: '住址与准驾车型栏', desc: '记录持证人常住邮寄地址及 Class / Endorsements 准驾分类代码。' },
      { name: '签名与机读条码区', desc: '正面预留手写签名位，背面通常对应高密度二维条码与磁条/机读区。' }
    ],
    useCases: [
      `面向 ${c} 用户的移动端实名认证（Onboarding）证件拍摄框比例与遮罩 UI 原型设计`,
      '证件 OCR 识别引擎对斜体字、多栏日期及地址折行的字段抽取基准测试（仅限合成占位数据）',
      '合规与风控团队培训中对照不同国家/州别驾照信息架构的视觉参考'
    ]
  }),
  passport: (s, c, f) => ({
    label: '护照信息页',
    intro: [
      `「${s}」展示的是 ${c} 护照资料页（Bio-data Page）的版面结构，目录标注格式为 ${f}。全球护照普遍遵循国际民航组织 **ICAO Doc 9303** TD3 规范（125mm × 88mm），在视觉防伪底纹之外保持高度统一的信息分区。`,
      `研究 ${c} 护照信息页的字段排布，重点在于理解双语字段标签、英文月份缩写日期格式（DD MMM YYYY）以及底部两行 44 位机读码（MRZ）的校验位规则，这对航旅、跨境支付与国际账户体系研发尤为关键。`
    ],
    fields: [
      { name: '证件类型与国家码', desc: `顶部标注 Type（P）、三位国家代码及唯一护照号码（Passport No.）。` },
      { name: '姓名与国籍栏', desc: '严格区分 Surname（姓）与 Given Names（名），并标注持证人国籍。' },
      { name: '出生与性别信息', desc: '包含 Date of birth、Place of birth 及 Sex，采用标准国际日期写法。' },
      { name: '签发与失效日期', desc: '列明签发机构（Authority）、Date of issue 与 Date of expiration。' },
      { name: 'TD3 两行机读区（MRZ）', desc: '底部两行各 44 字符的 OCR-B 机读编码，含复合校验位用于防误读校验。' }
    ],
    useCases: [
      'ICAO 9303 机读码（MRZ）解析算法与移动端实时扫描识别框适配测试',
      `支持 ${c} 护照录入的跨境电商、航旅或 SaaS 注册表单字段校验设计`,
      '内部合规培训展示国际旅行证件信息分区与防伪底纹布局'
    ]
  }),
  id_card: (s, c, f) => ({
    label: '身份证 / 居留证件',
    intro: [
      `「${s}」对应 ${c} 地区的居民身份证或居留证件版式条目，格式为 ${f}。国家级 ID 卡（ID-1 标准卡尺寸）通常具备极高的信息密度，并融合本地语言与拉丁字母双语对照。`,
      `在出海产品本地化过程中，研究 ${c} 身份证的号码位数、校验位规则以及正反面字段分布，有助于前端工程师设计更精准的输入掩码（Input Mask）与错误提示文案。`
    ],
    fields: [
      { name: '证件名称与国徽/机构标识', desc: `卡面顶部标明 ${c} 官方发证机关与证件全称。` },
      { name: '持证人姓名与性别', desc: '按当地规范排列本国文字姓名及英文拼写。' },
      { name: '唯一身份识别号', desc: '展示符合该国编码标准的国民身份证号或居留编号。' },
      { name: '出生日期与签发有效期', desc: '记录出生年月日、发证机关及卡面有效起止期限。' },
      { name: '人像与背面补充区', desc: '正面含高对比度证件照，背面常包含住址、芯片或机读码区域。' }
    ],
    useCases: [
      `针对 ${c} 市场开发的 App 实名表单正则校验与字段引导 UI 原型`,
      '多语言 OCR 引擎处理非拉丁字符与数字混排时的版面切分测试',
      '合规团队梳理不同国家居民身份证件基础字段的参考档案'
    ]
  }),
  bank_statement: (s, c, f) => ({
    label: '银行对账单',
    intro: [
      `「${s}」收录的是 ${c} 银行对账单（Bank Statement）版面模板，格式为 ${f}。银行账单在企业财务对账、跨境电商收款审核与地址证明（Proof of Address）研究中最为常见，其核心特征是严格的账期汇总与逐笔流水表格。`,
      `通过观察 ${c} 银行账单的排版规范，研发与产品团队可以清晰掌握页眉账号/IBAN/Routing 信息、期初与期末余额勾稽块（Opening / Closing Balance）以及多页流水表头的延续方式。`
    ],
    fields: [
      { name: '银行抬头与账单周期', desc: '顶部展示银行 Logo、分支机构地址、Statement Period 起止日期及页码。' },
      { name: '账户持有人与地址块', desc: '左侧或右上方列明账户持有人全称及账单寄送地址（Billing Address）。' },
      { name: '账户标识与余额汇总', desc: '包含 Account Number / IBAN / Sort Code、期初余额、存入/支出总额与期末余额。' },
      { name: '交易流水明细表', desc: '按 Date、Description（商户/摘要）、Debit、Credit 与 Balance 五栏对齐排布。' },
      { name: '页脚合规声明区', desc: '展示存款保险提示、银行客服方式及分页总计信息。' }
    ],
    useCases: [
      '财务 SaaS、记账软件导出 PDF 银行流水单的表格分页与金额右对齐 UI 设计',
      'Open Banking / 财务文档解析系统对多行商户摘要与余额勾稽关系的测试',
      '跨境合规与产品团队对照银行账单常见地址/账户字段的内部参考'
    ]
  }),
  utility: (s, c, f) => ({
    label: '水电煤/通信账单',
    intro: [
      `「${s}」属于 ${c} 地区的公共事业或电信账单（Utility Bill）版式条目，格式为 ${f}。水电、燃气、宽带及移动话费账单由于绑定了真实物理安装地址（Service Address），是地址证明类文件结构研究的典型代表。`,
      `此类账单的版面设计通常包含账单概览卡片、本期应缴总额（Total Amount Due）、用量趋势图以及详细的费率与税费拆分表，非常适合用来研究结构化消费账单的信息架构。`
    ],
    fields: [
      { name: '服务商标识与客户编号', desc: '展示水电/电信运营商标志、Account Number 及账单签发日期（Bill Date）。' },
      { name: '服务地址与账单地址', desc: '明确列出 Service Address（实际接入地址）与 Mailing Address。' },
      { name: '本期费用汇总卡', desc: '突出显示上期结余、本期新增费用、截止付款日（Due Date）与应付总额。' },
      { name: '用量与费率明细（Usage）', desc: '列明表计读数（kWh / m³ / 分钟数）、阶梯单价及政府附加税费。' },
      { name: '付款回执联（Remittance）', desc: '底部常设虚线撕裂回执区或自动扣款（AutoPay）状态说明。' }
    ],
    useCases: [
      '能源、通信与物业管理系统的账单中心页面及 PDF 电子账单模板设计',
      '地址信息抽取（Address Parsing）模型对服务地址与账单地址区分的测试',
      '产品团队研究海外常见地址证明文件字段组成的非生产原型参考'
    ]
  }),
  paystub: (s, c, f) => ({
    label: '工资单 / 收入证明',
    intro: [
      `「${s}」展示的是 ${c} 地区企业薪资单（Paystub / Earnings Statement）版式，格式为 ${f}。规范的工资单需要在一页内清晰呈现发薪周期、工时明细、税前应发、代扣税费及实发净额。`,
      `在薪酬管理软件（Payroll SaaS）与财务表单设计中，Paystub 最核心的架构在于「Current（本期）」与「YTD（本年累计）」双列对照以及银行直接存款（Direct Deposit）分发明细的严谨勾稽。`
    ],
    fields: [
      { name: '雇主与员工基础信息', desc: '包含公司名称及地址、员工姓名、工号、发薪周期（Pay Period）及发薪日。' },
      { name: '应发收入区（Earnings）', desc: '分项列出基本薪资、工时、加班费或奖金，并附本期与 YTD 累计。' },
      { name: '法定税费代扣（Taxes）', desc: '列明所得税、社保及医保等法定代扣项目。' },
      { name: '福利与专项扣除（Deductions）', desc: '展示商业保险、退休金计划或工会会费等扣款明细。' },
      { name: '实发净额与入账账户', desc: '汇总 Gross Pay 与 Net Pay，并标注转入银行账号尾号与金额。' }
    ],
    useCases: [
      'HR SaaS 与跨国薪酬系统自动生成 PDF 工资条的表格布局参考',
      '财务 OCR 模型对 Current / YTD 双列金额及勾稽校验的测试样本',
      '研究海外个人收入证明文件常见税务字段名称的培训资料'
    ]
  }),
  card: (s, c, f) => ({
    label: '银行卡 / 信用卡版面',
    intro: [
      `「${s}」收录的是 ${c} 发卡机构的信用卡/借记卡卡面视觉模板，格式为 ${f}。不同卡组织（Visa、Mastercard、American Express）在卡号分组、芯片位置与安全码排布上都有严格的行业规范。`,
      `对于支付收银台前端开发与金融类 App 界面设计师而言，参考标准卡面结构有助于优化卡号分段掩码、BIN 号自动识别以及持卡人信息展示组件。`
    ],
    fields: [
      { name: '发卡行与卡组织徽标', desc: '展示银行名称、产品等级（如 Platinum / Gold）及卡组织标识。' },
      { name: '卡号分段排版区', desc: '按卡组织标准展示 16 位（4-4-4-4）或 15 位（4-6-5）等距数字排版。' },
      { name: 'EMV 芯片与非接标识', desc: '标准金属芯片接触区与非接触式支付（Contactless）图标位置。' },
      { name: '有效期与持卡人姓名', desc: '包含 VALID THRU（MM/YY）及全大写英文持卡人姓名。' }
    ],
    useCases: [
      '跨境支付收银台、虚拟卡管理界面与卡组织自动识别组件的 UI 原型设计',
      '金融 App 绑卡引导页中标注卡号与有效期位置的示意图参考',
      '银行卡面视觉风格与品牌排版研究'
    ]
  }),
  invoice: (s, c, f) => ({
    label: '商业发票 / 购物账单',
    intro: [
      `「${s}」属于 ${c} 商业发票或消费购物账单（Invoice / Receipt）版式，格式为 ${f}。无论是线下零售小票还是 B2B 采购发票，都需要准确传递交易双方、商品 SKU、税率计算与支付状态。`,
      `研究此类单据模板，可帮助电商后台、ERP 系统及报销 SaaS 团队统一电子发票导出格式，并提升财务报销 OCR 对税额与小计行的识别准确率。`
    ],
    fields: [
      { name: '商户/卖方抬头与单号', desc: '包含商户名称、地址、税号、Invoice Number 及开票日期。' },
      { name: '买方与收货信息', desc: '列明客户姓名/公司、账单地址及配送地址（Shipping Address）。' },
      { name: '商品或服务明细行', desc: '展示 SKU、名称、数量、单价、折扣及行小计。' },
      { name: '税费与总计汇总区', desc: '拆分 Subtotal、运费、VAT/Sales Tax 与实付总额（Total）。' },
      { name: '支付方式与售后条款', desc: '标注付款渠道（卡尾号/转账）及退换货或保修说明。' }
    ],
    useCases: [
      '独立站、ERP 与跨境电商订单系统电子发票 PDF 导出模板设计',
      '企业费控报销系统对多币种发票税额与明细行抽取的算法测试',
      '商业单据信息架构与排版规范研究'
    ]
  }),
  corporate: (s, c, f) => ({
    label: '企业注册与商业资质文件',
    intro: [
      `「${s}」展示的是 ${c} 地区的企业注册证书或商业营业执照（Corporate Certificate / Business License）版式，格式为 ${f}。企业资质文件在 B2B 平台入驻、跨境收款开户（KYB）流程设计中具有核心地位。`,
      `不同司法管辖区（如美国各州、英国 Companies House、开曼/BVI 离岸注册地及中国企业）在公司编号、注册资本、成立日期及法定代表人/董事字段上各有规范，本条目提供了直观的版面结构参考。`
    ],
    fields: [
      { name: '签发注册机构抬头', desc: `标注 ${c} 负责公司登记的政府或注册署官方名称与徽标。` },
      { name: '企业法定名称与编号', desc: '展示完整注册公司名称及唯一企业注册号 / 统一社会信用代码。' },
      { name: '公司类型与成立日期', desc: '列明实体类型（LLC / Ltd / Corp 等）及正式核准成立日期。' },
      { name: '注册地址与经营范围', desc: '记录法定注册办公地址（Registered Office）及核准业务范围。' },
      { name: '注册官签字与钢印位', desc: '底部预留登记官签名、签发日期及官方印章区域。' }
    ],
    useCases: [
      'B2B 电商平台与企业 SaaS 的商家入驻（KYB）表单字段设计与核对清单梳理',
      '企业证照 OCR 系统对多国注册号与公司后缀识别的参考样本',
      '合规团队培训中对比在岸与离岸公司注册文件格式的视觉资料'
    ]
  }),
  authorization: (s, c, f) => ({
    label: '品牌/经销授权证书',
    intro: [
      `「${s}」属于品牌经销或商业授权证书（Authorization Certificate）版式条目，主要面向 ${c} 商业场景，格式为 ${f}。授权书用于明确品牌方授予代理商或门店的合法销售与商标使用边界。`,
      `在渠道管理系统与平台资质审核界面设计中，一份结构完整的授权证书必须清晰呈现授权主体、受权方、授权渠道/区域、唯一证书编号及有效期限。`
    ],
    fields: [
      { name: '品牌标识与证书标题', desc: '顶部放置品牌 Logo 及中英文「授权证书」标题。' },
      { name: '受权单位与门店信息', desc: '写明被授权公司全称、门店名称或指定网店链接。' },
      { name: '授权范围与有效期', desc: '界定授权产品线、销售区域及精确起止日期。' },
      { name: '证书编号与品牌签章', desc: '包含唯一授权编号及授权方公章/负责人签字位置。' }
    ],
    useCases: [
      '品牌渠道管理系统（PRM）自动生成经销商电子授权书的排版模板设计',
      '电商平台品牌资质审核页面中授权书必填项校验逻辑参考',
      '商业文书视觉框线与电子签章位置规范研究'
    ]
  }),
  diploma: (s, c, f) => ({
    label: '学历/职业资格证书',
    intro: [
      `「${s}」收录的是 ${c} 地区的学历学位或职业资格证书版式，格式为 ${f}。教育与职业证书在视觉上强调庄重感与权威性，通常采用对称式居中排版与装饰性边框。`,
      `对于在线教育平台（EdTech）、HR 背景核验系统及电子证书签发工具开发者而言，研究此类版式有助于设计结构清晰的结业/资质电子证书。`
    ],
    fields: [
      { name: '院校或发证机构徽标', desc: '顶部居中放置学校校徽或行业认证机构标志。' },
      { name: '持证人姓名与专业', desc: '突出展示获证人姓名、修读专业或职业资格等级。' },
      { name: '授予声明与日期', desc: '标准授予文书正文及学位/证书授予日期。' },
      { name: '校长/签发人签章与编号', desc: '底部包含机构负责人签名、印章及证书查验编号。' }
    ],
    useCases: [
      '在线教育平台与培训机构自动签发电子结业证书的版面模板设计',
      'HR 招聘系统中学历/职业证书上传指引与字段识别参考',
      '经典对称式荣誉证书排版与字体层级研究'
    ]
  }),
  civil: (s, c, f) => ({
    label: '民事登记证明文件',
    intro: [
      `「${s}」展示的是 ${c} 民事登记证明（如出生、婚姻或亲属关系证明）版式，格式为 ${f}。民事证明文件由地方登记机关签发，包含严谨的当事人信息与登记档案编号。`,
      `研究不同国家的民事证明排版，可为涉外公证系统、移民/签证辅助表单或保险理赔材料清单设计提供字段对照参考。`
    ],
    fields: [
      { name: '登记机关与档案编号', desc: `标注 ${c} 民事登记部门名称、卷宗号及证书编号。` },
      { name: '当事人核心信息', desc: '列明当事人姓名、性别、发生日期与地点。' },
      { name: '关联亲属/配偶栏', desc: '记录父母或配偶双方姓名、国籍及证件号等信息。' },
      { name: '登记官签章与签发日', desc: '底部附登记员签名、签发日期及官方防伪印章区。' }
    ],
    useCases: [
      '涉外公证、保险或政务服务平台的多语言表单字段对照',
      '多语种档案数字化与历史民事单据 OCR 排版研究',
      '内部合规培训展示不同法域民事证明信息结构'
    ]
  }),
  offer: (s, c, f) => ({
    label: '工作邀请函 / 雇佣证明',
    intro: [
      `「${s}」属于企业招聘与人力资源管理中的工作邀请函（Job Offer Letter）模板，格式为 ${f}。标准的 Offer Letter 需在正式简洁的商务信函格式中明确岗位、薪酬、入职日期与雇佣条款。`,
      `对于 HR SaaS 与跨国远程雇佣（EOR）平台而言，规范化的 Offer 模板能够显著提升候选人签约体验并降低用工条款遗漏风险。`
    ],
    fields: [
      { name: '企业信头（Letterhead）', desc: '顶部包含公司 Logo、注册名称、办公地址及 HR 联系方式。' },
      { name: '候选人与岗位信息', desc: '写明受聘人姓名、职位名称（Job Title）、汇报对象及工作地点。' },
      { name: '薪酬与福利条款', desc: '列明基础年薪/月薪、发薪频率、奖金及社保福利说明。' },
      { name: '入职日期与双方签署区', desc: '注明预计入职日（Start Date）、有效期及雇主/候选人签字栏。' }
    ],
    useCases: [
      '招聘管理系统（ATS）与 EOR 平台在线生成多语言 Offer 的文档模板设计',
      '企业 HR 标准化录用通知书的商务信函结构参考',
      '入职流程电子签约（e-Signature）表单字段位置规划'
    ]
  }),
  mockup: (s, c, f) => ({
    label: '手持/场景展示样板（Mockup）',
    intro: [
      `「${s}」属于视觉展示与场景合成样板（Mockup / 实拍场景模板），格式为 ${f}。这类资源通常用于设计稿在真实手持或桌面环境下的透视贴图展示。`,
      `在 UI/UX 设计与身份核验前端引导页制作中，设计师常利用合法授权的场景样板制作「正确拍摄示例图」，帮助用户理解卡片边角完整、光线均匀的拍摄要求。`
    ],
    fields: [
      { name: '智能对象替换层（Smart Object）', desc: '在 PSD 中通过透视变形图层承载卡片或纸张占位画面。' },
      { name: '环境光影与景深层', desc: '保留自然手指遮挡、桌面阴影及镜头景深，提升演示真实感。' },
      { name: '背景与分辨率规范', desc: '提供高分辨率实拍背景，适配桌面端与移动端引导插图裁切。' }
    ],
    useCases: [
      'App 实名认证引导页中的「正面拍摄规范示意图」UI 设计（配合虚构占位卡面）',
      '文创、工牌、会员卡等实体印刷品的设计提案效果展示',
      '计算机视觉模型在复杂背景下的卡片边缘检测算法研究'
    ]
  }),
  software: (s, c, f) => ({
    label: '文档工具与软件说明',
    intro: [
      `「${s}」属于文档浏览、排版与格式处理相关的工具条目。PDF 阅读器与矢量排版软件是产品经理、设计师及研发人员日常查看和校验电子单据版面规范的基础工具。`,
      `当前静态目录仅保留该软件条目的基础分类与名称索引，如需查看官方说明或相关资源服务，请前往 Filzra 官方网站。`
    ],
    fields: [
      { name: '工具定位', desc: '用于 PDF/矢量文档查看、注释、版面尺寸检查与基础格式处理。' },
      { name: '常见应用对象', desc: '配合 PDF、AI 或 PSD 等标准格式设计稿进行印前与屏幕显示校验。' }
    ],
    useCases: [
      '设计师与研发团队检查导出 PDF 单据的字体嵌入与分页边距',
      '跨平台文档渲染一致性对比测试'
    ]
  }),
  general: (s, c, f) => ({
    label: '文件版式目录条目',
    intro: [
      `「${s}」是 Filzra 全球文件模板资源库中收录的 ${c} 地区相关文件版式条目，标注格式为 ${f}。本页面用于展示该条目的分类归属、格式标记与本地预览图，方便产品与研发人员快速检索。`,
      `在跨区域产品设计与文档解析系统开发中，对照不同国家和行业的文件版面层级与字段命名习惯，能够有效提升表单交互设计与信息抽取的准确率。`
    ],
    fields: [
      { name: '条目名称与归属地区', desc: `记录资源标题及所属国家/地区标记（${c}）。` },
      { name: '文件格式与分类', desc: `标注源文件格式（${f}）与目录所属业务分类。` },
      { name: '版面预览参考', desc: '展示对应条目的静态缩略图，用于观察整体视觉排版与区块划分。' }
    ],
    useCases: [
      '产品与设计团队进行跨地区文档界面原型设计与信息架构调研',
      '文档理解与版面分析模型的类别索引参考',
      '内部合规培训中演示不同类型文件结构差异'
    ]
  })
};

let updated = 0;
for (const row of data) {
  if (PILOT_IDS.has(row.id)) continue;
  const country = detectCountry(row);
  const format = detectFormat(row.title);
  const subType = detectSubType(row);
  const subject = cleanSubject(row.title);
  const bp = BLUEPRINTS[subType](subject, country, format);

  row.country = country;
  row.format = format;
  row.summary = `${subject}（${country} · ${bp.label}，${format} 格式）版式结构、核心字段拆解、合规研究用途与常见问题说明。`;
  row.excerpt = row.summary;
  row.article = {
    intro: bp.intro,
    fields: bp.fields,
    useCases: bp.useCases,
    faq: [
      {
        q: `「${subject}」属于哪类文档，主要包含哪些格式？`,
        a: `该条目在目录中归类为 ${country} · ${bp.label}，标注的文件格式为 ${format}，可用于观察对应类型的版面层级与字段布局。`
      },
      {
        q: '页面中的预览图和字段说明可以用于真实 KYC 或平台认证吗？',
        a: '严禁用于任何真实身份核验、地址证明、银行开户或平台审核。本站所有条目仅限非生产环境的版式研究、UI 原型设计与内部合规培训参考。'
      },
      {
        q: '如何查看该条目的完整官方介绍或会员服务？',
        a: '当前 GitHub Pages 为静态目录浏览版，如需登录、注册、VIP 会员或官方服务说明，请点击页面按钮前往 www.filzra.com。'
      }
    ]
  };
  updated++;
}

fs.writeFileSync(DATA_PATH, JSON.stringify(data));
const unclassifiedLeft = data.filter(r => r.country === 'Unclassified' || r.country === 'Global / Multi-Region').length;
console.log(JSON.stringify({ total: data.length, updated, pilotsPreserved: PILOT_IDS.size, withArticle: data.filter(r => r.article).length, unclassifiedOrGlobal: unclassifiedLeft }));
