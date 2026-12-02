const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, 'data.json');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

const PILOT = {
  'gf-buy-pipe-shopping-invoice-kyc-pdf': {
    country: 'Indonesia',
    format: 'PDF',
    summary: '解析 +GF+（Georg Fischer）管材采购报价单与商业发票 PDF 模板的版面层级、抬头字段、明细表结构及在出海 B2B 账单 UI 与 OCR 解析中的参考价值。',
    article: {
      intro: [
        '该条目收录的是一份面向工业管材采购场景的商业报价单/购物发票版式（+GF+ Buy Pipe Shopping Invoice），文件格式为 PDF，页面顶部包含明确的报价单标识（QUOTATION）与品牌抬头，主体展示买卖双方公司名称、印尼地区联系地址、客户编号、报价有效期及付款条款。',
        '在跨境 B2B 贸易、供应链系统及企业级地址核验（KYB）界面设计中，商业发票与采购账单往往承担「交易凭证」与「企业经营地址辅助说明」双重信息结构。研究此类真实工业单据的排版逻辑，有助于研发团队梳理多行商品 SKU、单价/小计对齐及底部银行电汇（SWIFT/Bank Details）区块的展示规范。'
      ],
      fields: [
        { name: '单据抬头与编号区', desc: '包含单据类型（QUOTATION / INVOICE）、品牌标识、Reference 编号与签发日期。' },
        { name: '买卖双方主体信息', desc: '买方公司名称、收货/注册地址（如印尼城市与邮编）、联系人电话及邮箱。' },
        { name: '交易条款与有效期', desc: '列明报价有效日期（Valid to date）、交货方式（Terms of delivery）与付款条件（Terms of payment）。' },
        { name: '商品明细表格（Line Items）', desc: '按 Pos 序号、物料编码（Material No.）、规格描述、数量、单价及总价分栏排布。' },
        { name: '企业签章与汇款银行区', desc: '页脚附带卖方注册地址、税号（NPWP）及多币种银行账户与 SWIFT 代码。' }
      ],
      useCases: [
        'B2B 采购与 ERP 系统导出 PDF 单据的版面层级与表格分页原型设计',
        '财务 OCR / 文档解析模型对工业物料编号、多行规格及银行汇款块的字段标注测试',
        '合规与产品团队对照东南亚地区商业发票/地址证明常见字段的内部培训展示'
      ],
      faq: [
        { q: '这份 +GF+ 发票模板适合用来研究哪类文档结构？', a: '适合研究跨国工业制造或 B2B 贸易领域的标准报价单与商业发票结构，尤其是明细表与页脚银行信息区的排版。' },
        { q: '为什么条目中标注了 KYC 地址证明？', a: '在部分企业或商业场景的界面分类中，带有完整主体名称与物理地址的正式商业账单常被归入地址类单据参考目录，但本页面仅作非生产版式研究，不可用于任何真实核验。' },
        { q: '页面展示的 PDF 模板可以直接下载吗？', a: '当前 GitHub Pages 静态站仅提供条目检索、结构说明与本地预览图，完整资源获取与会员服务请前往 Filzra 官方网站。' }
      ]
    }
  },
  'america-usa-hawaii-dl-ps-psd-v2': {
    country: 'United States',
    format: 'PSD (Photoshop)',
    summary: '美国夏威夷州（Hawaii）驾照 V2 版 PSD 模板版面结构解析：AAMVA 标准字段分布、驾照类别、防伪水印区域及在海外 KYC 引导页设计中的参考用途。',
    article: {
      intro: [
        '美国各州驾照（Driver License）均由州级机动车辆管理部门（如夏威夷各县 DMV）独立发行，但在字段编码与机读区上普遍遵循北美机动车辆管理者协会（AAMVA）标准。本条目展示的是夏威夷州 V2 版驾照的图层版式参考，格式为 PSD。',
        '夏威夷驾照在视觉上具有鲜明的州徽与热带海洋背景底纹特征，同时在信息层级上严格区分持证人姓名、住址、出生日期、有效期及驾照等级（Class 3 等）。对于出海金融科技与身份核验前端团队而言，理解美国不同州驾照的版式差异，是优化证件拍摄框引导与 OCR 容错率的关键。'
      ],
      fields: [
        { name: '州别标识与证件头', desc: '顶部标注 HAWAII DRIVER LICENSE 字样及州徽底纹，用于视觉快速识别签发地。' },
        { name: '持证人主像与副像（Ghost Photo）', desc: '左侧为主人像区，右下或右侧常设半透明小尺寸副像以模拟光学防伪层。' },
        { name: 'DL 编号与日期组', desc: '包含 License No.、签发日（ISS）、到期日（EXP）及出生日期（DOB），数字采用高对比度等宽字体。' },
        { name: '生理特征与地址栏', desc: '列明身高（HGT）、体重（WGT）、眼色（EYES）、性别（SEX）及完整美国本土邮寄地址。' },
        { name: '签名区与背面条码区', desc: '正面底部包含持证人手写签名位；背面通常对应 PDF417 二维条码与 1D 条码区块。' }
      ],
      useCases: [
        '美国市场 App 实名认证（Onboarding）拍摄框与遮罩 UI 原型设计',
        'AAMVA 字段规则与证件 OCR 识别引擎在多背景底纹下的对比测试（仅限合成占位数据）',
        '合规审核团队识别美国不同州别驾照视觉版面差异的内部培训资料'
      ],
      faq: [
        { q: '美国各州驾照版式为什么差异这么大？', a: '美国驾照由 50 个州及特区分别设计与制发，视觉底纹和字段排列各有特色，但背面条码数据编码通常遵循统一的 AAMVA 标准。' },
        { q: 'V2 版本与早期版本在目录中代表什么？', a: '通常用于区分同一地区驾照改版前后的版面样式（如字体排版、底纹图案或防伪区域位置更新）。' },
        { q: '本页面能否用于实际身份认证？', a: '不能。本静态目录仅用于非生产环境的视觉与信息架构研究，严禁用于任何平台的 KYC 身份核验。' }
      ]
    }
  },
  'uk-england-dl-ps-psd-new': {
    country: 'United Kingdom',
    format: 'PSD (Photoshop)',
    summary: '英国 DVLA 新版驾驶证（Photocard Driving Licence）PSD 模板结构解析：1–9 号标准编号字段含义、驾驶准驾类别与合规 UI 原型参考。',
    article: {
      intro: [
        '英国驾照由驾驶和车辆标准局（DVLA，北爱尔兰为 DVA）签发，采用欧洲标准塑料卡（ID-1 尺寸）与统一的「数字编号字段体系」。本条目对应英国新版（New）驾驶证 PSD 版式，适合用来研究英联邦及欧洲体系证件的标准化编号排版。',
        '与美国驾照直接写明英文标签不同，英国驾照正面使用 1、2、3、4a、4b、4c、5、8、9 等固定序号分别对应姓、名、出生日期、签发/到期日、签发机构、驾驶证号、住址及准驾车型。这种高度结构化的编号方式在跨国 OCR 解析与多语言前端表单对照中非常具有参考价值。'
      ],
      fields: [
        { name: '1 & 2 姓名字段', desc: '1 为 Surname（姓氏），2 为 First names（名字及中间名），全部采用大写字母排版。' },
        { name: '3 出生日期与出生地', desc: '采用 DD.MM.YYYY 格式，后接出生国家或地区名称（如 UNITED KINGDOM）。' },
        { name: '4a / 4b / 4c 签发与有效期', desc: '分别标注照片卡签发日期、到期日期及签发机构缩写（DVLA）。' },
        { name: '5 英国驾照唯一编码', desc: '由 16 位字母与数字组合构成，编码规则内含姓氏首字母、出生日期编码与校验字符。' },
        { name: '8 地址与 9 准驾类别', desc: '8 为持证人英国居住地址，9 列出准驾车辆代码（如 B、AM、f/k/q）。' }
      ],
      useCases: [
        '面向英国及欧洲用户的跨境电商/金融 App 证件字段自动填充（Autofill）原型设计',
        '基于 1–9 编号体系的文档解析规则编写与界面多语言提示文案对照',
        '合规培训中讲解英国 DVLA 卡片正面结构与 16 位驾照号规则的视觉示例'
      ],
      faq: [
        { q: '英国驾照上的数字 1 到 9 代表什么？', a: '这是欧洲及英国 Photocard 驾照的统一标准字段序号，确保不同语言环境下审核人员和解析系统都能按序号定位姓名、出生日期和驾照号。' },
        { q: '英国驾照通常能否兼作地址证明？', a: '因为正面第 8 栏直接印有持证人当前住址，英国本地机构在日常业务中常将其列为常见地址核对参考证件之一。' },
        { q: '哪里可以获取相关原始设计说明或会员服务？', a: '请通过 Filzra 官方网站（www.filzra.com）查看官方资源说明与会员服务。' }
      ]
    }
  },
  'america-usa-passport-template-ps-psd-v1-1': {
    country: 'United States',
    format: 'PSD (Photoshop)',
    summary: '美国护照信息页（V1-1 版）PSD 模板结构解析：ICAO 9303 机读区（MRZ）两行 44 字符规范、生物特征页排版与前端核验 UI 设计参考。',
    article: {
      intro: [
        '美国护照（United States Passport）是全球最具代表性的国际旅行证件之一，其资料页（Bio-data Page）严格遵循国际民航组织 **ICAO Doc 9303** 机读旅行证件规范。本条目收录的 V1-1 版 PSD 模板完整呈现了资料页的视觉分栏与底部两行机读码（MRZ）布局。',
        '对于开发全球化身份核验流程（如航旅订票、跨境开户、远程入职）的产品与研发团队来说，美国护照资料页是验证 MRZ 校验位算法、TD3 尺寸比例（125mm × 88mm）以及双栏多字段自适应排版的经典样本。'
      ],
      fields: [
        { name: '证件类型与国家代码', desc: '顶部标注 Type（P）、Code（USA）及 9 位美国护照号码（Passport No.）。' },
        { name: '持证人姓与名', desc: '分栏展示 Surname 与 Given Names，支持长姓名折行与全大写输出。' },
        { name: '国籍与出生信息', desc: '包含 Nationality（UNITED STATES OF AMERICA）、Date of birth、Place of birth（州或国家）及 Sex。' },
        { name: '签发与失效日期', desc: 'Date of issue 与 Date of expiration，通常采用 DD MMM YYYY（如 15 JAN 2024）英文月份缩写格式。' },
        { name: 'TD3 两行机读区（MRZ）', desc: '底部两行各 44 位 OCR-B 字体字符，以 < 填充，包含护照号、国籍、出生日期、有效期及复合校验位。' }
      ],
      useCases: [
        'ICAO 9303 TD3 机读码（MRZ）解析器与前端实时扫描框比例适配测试',
        '航旅、酒店 PMS 或跨境支付平台的护照信息录入表单字段对照',
        '内部教学展示美国护照资料页防伪底纹（星条旗与白头鹰元素）及排版层级'
      ],
      faq: [
        { q: '护照底部的两行字符（MRZ）有什么作用？', a: 'MRZ（Machine Readable Zone）遵循 ICAO 9303 标准，包含 4 个校验位，用于快速机读识别并校验护照号、出生日期和有效期是否被误读。' },
        { q: '为什么日期采用英文月份缩写而不是纯数字？', a: '国际护照普遍采用「日 + 三位英文月份 + 四位年份」以避免美式（MM/DD）与欧式（DD/MM）日期歧义。' },
        { q: '本页面是否提供真实护照制作或核验服务？', a: '不提供。本站仅作静态目录浏览与版式研究参考，严禁用于任何真实身份核验或证件伪造。' }
      ]
    }
  },
  'canada-passport-psd-photoshop-ps-2013': {
    country: 'Canada',
    format: 'PSD (Photoshop)',
    summary: '加拿大 2013 版电子护照（ePassport）资料页 PSD 模板结构解析：英法双语字段标签、ICAO MRZ 布局与双语身份表单设计参考。',
    article: {
      intro: [
        '加拿大自 2013 年起全面启用 36 页电子护照（ePassport），其资料页最显著的特征是严格贯彻**英语与法语双语并列**的字段标签规范（如 Surname/Nom、Given names/Prénoms、Nationality/Nationalité）。本条目展示的正是该 2013 版加拿大护照 PSD 版面结构。',
        '研究加拿大护照的版面设计，不仅能帮助开发者理解 ICAO 9303 标准在北美多语言国家的具体落地方式，也能为需要支持英法双语（EN/FR）的北美 SaaS 注册与合规表单提供直接的术语和字段顺序参考。'
      ],
      fields: [
        { name: '双语证件头部', desc: '同时标注 PASSPORT / PASSEPORT 与国家代码 CAN，顶部配有枫叶与电子护照芯片标识。' },
        { name: '英法双语个人信息区', desc: '依次排列 Surname/Nom、Given names/Prénoms、Nationality/Nationalité 及 Date of birth/Date de naissance。' },
        { name: '签发机构与出生地', desc: 'Place of birth/Lieu de naissance 及 Issuing authority/Autorité émettrice（如 Passport Canada）。' },
        { name: '双语日期格式', desc: '日期栏常采用双语月份缩写（如 12 JAN/JAN 2020 或 12 MAI/MAY 2020），极具加拿大特色。' },
        { name: '底部 44×2 MRZ 区', desc: '符合 ICAO TD3 标准的双行机读码，第一行以 P<CAN 开头。' }
      ],
      useCases: [
        '多语言 OCR 解析系统处理「英/法双语斜杠日期」的兼容性测试',
        '面向加拿大市场的金融、教育或政务 SaaS 双语 KYC 表单文案对照',
        '对比不同年份（2013 版与后续改版）加拿大护照信息页视觉层级的参考档案'
      ],
      faq: [
        { q: '为什么加拿大护照上的月份经常写成两个缩写？', a: '因为加拿大官方语言为英语和法语，部分月份（如五月 MAY/MAI、七月 JUL/JUIL）在两种语言中缩写不同，因此会并列印刷。' },
        { q: '2013 版加拿大护照在排版上有什么特点？', a: '2013 版引入了聚碳酸酯防伪理念与丰富的枫叶底纹，同时保持了清晰的左图右文与底部 MRZ 分区。' },
        { q: '预览图中的资料可以用于实际注册吗？', a: '严禁用于任何真实注册、身份核验或银行开户流程，仅限界面原型与合规研究参考。' }
      ]
    }
  },
  'china-hongkong-id-ps-photoshop-psd': {
    country: 'China',
    format: 'PSD (Photoshop)',
    summary: '中国香港居民身份证（HKID）PSD 模板结构解析：中英文姓名排版、电码（CCC）、括号校验位规则及亚太区身份表单设计参考。',
    article: {
      intro: [
        '中国香港特别行政区居民身份证（HKID）由香港入境事务处签发，是亚太地区信息密度极高、编码规则非常严谨的身份卡之一。本条目展示的 PSD 模板呈现了香港身份证正面经典的「中英双语姓名 + 中文电码（CCC）+ 符号代码（如 ***AZ）」排版结构。',
        '对于开发面向大湾区或亚太区跨境金融、证券开户、本地生活服务的应用团队而言，香港身份证不仅涉及繁体中文与英文姓名（通常为「姓在前、名在后」的逗号分隔格式）映射，还涉及独特的身份证号码末尾括号校验位（0–9 或 A）校验逻辑。'
      ],
      fields: [
        { name: '中英文姓名栏', desc: '上方为繁体中文姓名，下方为全大写英文姓名（例如 CHAN, Tai Man）。' },
        { name: '中文电码（CCC）', desc: '对应中文姓名每个汉字的四位标准电报码，常位于中文姓名下方或右侧。' },
        { name: '香港身份证号码', desc: '由 1 或 2 位英文字母 + 6 位数字 + 括号内 1 位校验字符（如 A123456(7)）组成。' },
        { name: '出生日期与符号代码', desc: '出生日期采用 DD-MM-YYYY 格式，下方附有代表居留权及核实资格的符号组合（如 ***AZ）。' },
        { name: '签发日期与防伪底纹', desc: '左下或右下标注首次签发与本次签发日期，卡面带有紫荆花与维多利亚港等防伪元素。' }
      ],
      useCases: [
        '港股券商、跨境钱包或大湾区政务 App 的 HKID 正则校验与输入框提示 UI 设计',
        'OCR 系统同时识别繁体中文、英文拼写与四位中文电码（CCC）的字段对齐研究',
        '合规培训中讲解香港身份证符号代码（***AZ 等）与校验位算法的视觉参考'
      ],
      faq: [
        { q: '香港身份证号码末尾括号里的数字或字母 A 是什么？', a: '那是香港身份证的校验码（Check Digit），通过加权模 11 算法计算得出，余数为 10 时以字母 A 表示，用于防止录入错误。' },
        { q: '卡面上的四位数字电码（CCC）有什么用途？', a: 'Commercial Code（中文电码）将繁体汉字映射为 4 位数字，便于在纯英文/数字系统中唯一检索和核对中文姓名。' },
        { q: '该静态页面提供文件下载吗？', a: '不提供下载或任何核验服务，相关资源详情请前往 Filzra 官方网站查看。' }
      ]
    }
  },
  'american-express-delta-skymiles-card-ps-psd': {
    country: 'United States',
    format: 'PSD (Photoshop)',
    summary: '美国运通达美航空联名信用卡（Amex Delta SkyMiles）PSD 模板结构解析：15 位卡号分组规则、4 位 CID 安全码位置与支付表单 UI 参考。',
    article: {
      intro: [
        '美国运通（American Express，简称 Amex）信用卡与常见的 Visa / Mastercard 在卡号位数与排版规范上有明显区别。本条目收录的 Delta SkyMiles 联名卡 PSD 模板，直观展示了 Amex 标志性的 **15 位卡号（4-6-5 分组）** 以及印制在卡面正面的 **4 位安全码（CID）** 布局。',
        '对于设计国际支付收银台（Checkout UI）、信用卡绑定组件或支付风控前端的工程师而言，正确适配 Amex 的 4-6-5 空格自动分段与 4 位正面 CID 提示图，是降低欧美用户支付流失率的重要细节。'
      ],
      fields: [
        { name: '发卡行与联名品牌标识', desc: '展示 DELTA SKY MILES 与 AMERICAN EXPRESS 标志，体现航空里程联名卡视觉风格。' },
        { name: '15 位 Amex 卡号区', desc: '以 34 或 37 开头，采用 4-6-5 分组（例如 3759 876543 21001），区别于常规 4-4-4-4。' },
        { name: '4 位正面安全码（CID）', desc: '不同于 Visa/Mastercard 背面 3 位 CVV，Amex 的 4 位安全码印在卡面正面右侧。' },
        { name: '有效期与持卡人姓名', desc: '通常标注 MEMBER SINCE（入会年份）与 VALID THRU（MM/YY）及大写英文持卡人姓名。' },
        { name: 'EMV 芯片与非接标识', desc: '左侧嵌有金属接触式 EMV 芯片区域及非接触式支付波浪符号。' }
      ],
      useCases: [
        '跨境电商收银台与订阅制 SaaS 绑卡表单的卡组织自动识别（BIN 34/37）与分段掩码 UI 设计',
        '在输入安全码时向用户动态展示「正面 4 位 CID」而非「背面 3 位 CVV」的引导插图参考',
        '金融类 App 虚拟卡列表与卡面视觉组件的设计原型参考'
      ],
      faq: [
        { q: '为什么 Amex 信用卡只有 15 位卡号？', a: '这是美国运通沿用的行业编码标准，以 34 或 37 开头，固定为 4-6-5 共 15 位数字，同样适用 Luhn 校验算法。' },
        { q: 'Amex 的安全码在哪里？', a: 'Amex 的 4 位数字安全码（CID）通常印在卡面正面卡号上方右侧，而不是背面签名条旁。' },
        { q: '这些卡面模板可以用于真实支付或绑卡吗？', a: '绝对不可以。模板仅用于 UI 设计、前端组件开发与视觉研究，不对应任何真实银行账户或有效卡号。' }
      ]
    }
  },
  'uk-clydesdale-bank-mastercard-ps-psd': {
    country: 'United Kingdom',
    format: 'PSD (Photoshop)',
    summary: '英国克莱兹戴尔银行万事达卡（Clydesdale Bank Mastercard）PSD 模板结构解析：16 位卡号排版、英国银行 Sort Code 关联与支付原型参考。',
    article: {
      intro: [
        '克莱兹戴尔银行（Clydesdale Bank，现已并入 Virgin Money UK 体系）是苏格兰历史悠久的商业银行之一。本条目展示的 UK Clydesdale Bank Mastercard PSD 模板，呈现了典型英国商业银行借记卡/信用卡的标准 16 位卡号（4-4-4-4 分组）与万事达双圆标识版面。',
        '在研究英国金融界面与 Open Banking / Faster Payments 生态时，英国银行卡正面除了常规卡号和有效期外，借记卡体系常与本地 6 位 **Sort Code**（分行代码）及 8 位 Account Number 体系并存，是设计英镑结算与本地化支付表单时的重要背景知识。'
      ],
      fields: [
        { name: '银行品牌与 Mastercard 标识', desc: '顶部/左上角展示 Clydesdale Bank 徽标，右下角为标准红黄双圆 Mastercard 标志。' },
        { name: '16 位标准卡号', desc: '以 51–55 或 2221–2720 开头，采用 4-4-4-4 四组等距排列。' },
        { name: '有效期与持卡人姓名', desc: '包含 VALID FROM / EXPIRES END（MM/YY）及持卡人英文全名。' },
        { name: 'EMV 芯片与非接区域', desc: '标准 ISO/IEC 7816 芯片位与 Contactless 标识布局。' }
      ],
      useCases: [
        '面向英国市场的金融科技产品、多币种钱包与卡管理界面 UI 原型设计',
        '支付表单中 Mastercard 4-4-4-4 输入格式化与 BIN 识别测试',
        '英国商业银行历史卡面视觉风格与品牌演变研究'
      ],
      faq: [
        { q: '英国银行卡和美国银行卡在表单字段上有什么常见差异？', a: '英国传统借记卡体系常同时涉及 16 位卡号与 6 位 Sort Code + 8 位账号，且部分卡片会保留 Valid From（生效日期）字段。' },
        { q: 'Clydesdale Bank 现在还使用这个品牌吗？', a: '该行在重组后逐步整合至 Virgin Money 品牌下，因此该条目也具有英国银行业历史版式参考价值。' },
        { q: '该模板是否包含真实卡号或可用于开户验证？', a: '不包含真实卡号，且严禁用于任何真实支付、开户或 KYC 核验场景。' }
      ]
    }
  },
  'america-cox-com-paystub-template-pdf': {
    country: 'United States',
    format: 'PDF',
    summary: '美国 Cox Communications（COX.com）工资单/收入证明 PDF 模板结构解析：Earnings、Deductions、YTD 累计栏位与北美薪酬系统表单设计参考。',
    article: {
      intro: [
        '在美国，正规企业发放的工资单（Paystub / Earnings Statement）是最常见的个人收入证明文件之一，广泛用于租房背景审查、汽车分期及信贷评估的流程设计参考。本条目展示的 COX.com Paystub PDF 模板，完整还原了北美大型企业标准双栏/三栏式薪资明细表的排版逻辑。',
        '不同于国内常见的单行工资条，美国 Paystub 必须清晰区分「本期金额（Current）」与「本年累计（YTD, Year-to-Date）」，并严格拆分税前收入（Gross Pay）、联邦/州代扣税项（Taxes）、福利扣款（Deductions）以及实发净额（Net Pay）。'
      ],
      fields: [
        { name: '雇主与员工信息头', desc: '包含公司名称（如 Cox Communications）、员工姓名、员工号、发薪周期（Pay Period）及发薪日（Pay Date）。' },
        { name: '收入明细区（Earnings）', desc: '列明正常工时（Regular Hours）、时薪/基薪、加班费及奖金，并分别给出 Current 与 YTD 金额。' },
        { name: '税项扣缴区（Taxes）', desc: '细分联邦所得税（Federal Income Tax）、社保税（Social Security / OASDI）、医保税（Medicare）及州税。' },
        { name: '福利与税前扣除（Deductions）', desc: '展示医疗/牙科保险、401(k) 退休金等扣款项目。' },
        { name: '汇总与直接存款区（Net Pay & Direct Deposit）', desc: '底部总结 Gross Pay、Total Deductions 与 Net Pay，并附银行账户尾号分发明细。' }
      ],
      useCases: [
        '北美 HR SaaS、薪酬管理系统（Payroll）导出 PDF 工资单的表格结构与对齐设计',
        '金融风控或信贷评估系统中对 Paystub「Current vs YTD」勾稽关系的 OCR 解析规则研发',
        '财务与合规团队对照美国联邦/州税项字段名称的内部培训材料'
      ],
      faq: [
        { q: '美国 Paystub 中最重要的核对字段是什么？', a: '在财务与文档解析研究中，核心是 Current（本期）与 YTD（本年累计）两列数据，以及 Gross Pay 减去 Taxes 和 Deductions 后是否等于 Net Pay。' },
        { q: '为什么该条目在旧分类中同时出现 Address/收入标签？', a: '因为美国工资单顶部通常会印有员工的居住邮寄地址，部分目录会将其同时关联至地址与收入类文档索引，实际内容结构属于标准薪资明细单。' },
        { q: '可以用这类模板生成工资单去申请贷款或租房吗？', a: '严禁这样做。伪造收入证明属于欺诈行为，本页面仅供软件研发、HR 系统设计及文档排版研究参考。' }
      ]
    }
  },
  'adidas-authorization-certificate-chinese-ps-psd-v2': {
    country: 'China',
    format: 'PSD (Photoshop)',
    summary: '阿迪达斯（Adidas）中文经销店授权证书 V2 版 PSD 模板结构解析：品牌授权书要素、有效期、授权区域与电商/企业资质展示 UI 参考。',
    article: {
      intro: [
        '在品牌分销、线下专卖店加盟及跨境电商平台品牌备案场景中，品牌授权书（Authorization Certificate / Letter of Authorization）是证明经销商合规销售资格的核心商业文书。本条目收录的 Adidas 中文经销店授权证书（V2）PSD 模板，展示了典型运动品牌中文授权证书的框线、徽标与正文排版规范。',
        '从前端展示与企业资质管理系统设计的角度看，授权证书既要突出品牌视觉识别（如标志性的三叶草或三条纹 Logo 位置），又必须在正文中明确受权主体全称、授权销售渠道/门店范围、唯一授权编号以及起止有效期。'
      ],
      fields: [
        { name: '证书边框与品牌标识区', desc: '顶部居中放置品牌 Logo 与中英文标题「授权证书 / Authorization Certificate」。' },
        { name: '受权主体与门店名称', desc: '明确写出被授权公司全称或指定经销门店名称、营业执照注册号或门店编号。' },
        { name: '授权范围与区域条款', desc: '界定可销售的产品线（如鞋服、配件）、线上/线下渠道限制及指定经营区域。' },
        { name: '证书编号与有效期限', desc: '标注唯一 Certificate No. 及精确到日历天的授权起止时间（Valid From / To）。' },
        { name: '授权方落款与签章位', desc: '右下角预留授权品牌方公司名称、负责人签字位及电子/实体公章区域。' }
      ],
      useCases: [
        'B2B 供货商管理后台（SRM）与品牌加盟商资质档案页的证书预览组件设计',
        '电商平台商家资质审核表单中「授权书必填字段清单」的梳理参考',
        '企业级电子签章与自动生成 PDF/图片版证书的模板排版研究'
      ],
      faq: [
        { q: '一份标准的商业品牌授权书通常需要包含哪些核心要素？', a: '通常必须包含授权方与被授权方全称、授权产品或品牌范围、授权期限、唯一编号以及授权方有效签章。' },
        { q: 'V2 版本与原版有何区别？', a: '在资源目录中，V2 通常表示针对边框装饰、中文字体层级或签章位置调整后的第二版视觉版式。' },
        { q: '能否用此类模板制作授权书提交给电商平台审核？', a: '严禁用于任何真实平台资质审核或品牌备案。真实授权书必须由品牌方正式签发并加盖有效公章。' }
      ]
    }
  }
};

let updated = 0;
for (const row of data) {
  const patch = PILOT[row.id];
  if (!patch) continue;
  row.country = patch.country;
  row.format = patch.format;
  row.summary = patch.summary;
  row.excerpt = patch.summary;
  row.article = patch.article;
  updated++;
}

fs.writeFileSync(DATA_PATH, JSON.stringify(data));
console.log(JSON.stringify({ updated, total: data.length }));
