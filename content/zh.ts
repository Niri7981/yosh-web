import type en from "./en";

const zh: typeof en = {
  meta: { title: "Yosh — 让 Agent 在预算内购买 API 数据", faqTitle: "关于 Yosh 的常见问题" },
  accessibility: { grabSleeper: "抱起睡着的 Yosh", dragSleeper: "按住 Yosh 拖动，松手后它会回到石柱上。也可以按方向键移动，按 Esc 放下。", skip: "跳转至正文", hero: "用 Yosh 授权 Agent 购买数据", back: "Yosh，返回首页", mainNav: "主导航", resources: "Yosh 相关资源", spirit: { idle: "Yosh 睁着眼睛安静地漂浮", focused: "Yosh 正在专注", waiting: "Yosh 正在等待", curious: "Yosh 正在观察", notified: "Yosh 收到了提醒", sleeping: "Yosh 正在休息" } },
  nav: { product: "接入", howItWorks: "购买流程", docs: "指南", roadmap: "路线图", github: "GitHub", getStarted: "安装", chapters: "首页章节导航", language: "语言" },
  hero: {
    statement: "You set. Agents pay.",
    subtitle: "在 Mac 上装一次，多个 Agent 共用一个钱包。谁能买哪项 API、最多花多少，由你决定。",
    bodySecondary: "像 Git 一样，Yosh 在本机装一次，就能从不同工具里调用。",
    bodyPrimary: "从 Claude Code 换到 Grok CLI，同一份购买记录仍然可查。新接入的 Agent 花钱前，需要你单独授权。",
    exampleLink: "看一笔真实购买",
    hosts: "本机接入 · Codex、Claude Code、Grok CLI",
    dotAccess: "Dot · 查询账单",
    authority: "在你的权限之内", directDownloadLabel: "直接下载 / macOS", directDownloadLink: "下载适用于 Apple Silicon 的 Yosh v0.1.0 Beta", copyDownloadLink: "复制下载链接", linkCopied: "链接已复制", copyFailed: "复制失败，请点击下载地址" },
  common: { testUsdc: "测试 USDC", request: "请求", within: "在权限之内", outside: "超出权限", approved: "已批准", denied: "已拒绝" },
  howItWorks: {
    title: ["这份数据，", "Codex 能买吗？"],
    chapters: [
      { title: "谁来买", copy: "你授权 Codex 使用一家行情 API，为这次 SOL 研究取数。" },
      { title: "能花多少", copy: "未来一小时内，Codex 可在这家 API 花费共计 0.40 测试 USDC，每次最多 0.20。" },
      { title: "试两种报价", copy: "同一家 API 的最新价格报价为 0.20，近 30 天的行情报价为 0.30。选一项，看看 Yosh 是否批准。" },
    ],
    configuration: ["模拟购买 · SOL 行情研究", "本次预算尚未使用"],
    requests: "请求购买", resources: { snapshot: "SOL 最新价格", analysis: "近 30 天行情" },
    facts: { daily: "所有 Agent 的每日上限", grant: "这家 API 的总预算", transaction: "单次查询上限", expiry: "授权到期时间", oneHour: "一小时后", quote: "API 报价" },
    requestChoices: "选择一份行情报价", reserved: "已预留 0.20 测试 USDC。", notReserved: "报价超过了 0.20 的单次查询上限。", evaluating: "正在核对报价…", simulation: "此模拟不会扣款。",
    within: "在限额内", outside: "超出限额",
    announcedApproved: "已批准并预留额度。", announcedDenied: "已拒绝。报价超过单次查询上限。", announcedSimulation: "模拟演示，未扣款。", announcedEvaluating: "正在核对报价。",
  },
  budget: {
    title: ["如果 API", "换个报价呢？"],
    body: "拖动圆点或用方向键调整报价。越过单次查询上限，看看 Yosh 会怎样处理这笔购买。",
    context: "模拟报价 · 测试 USDC", daily: "所有 Agent 的每日上限", transaction: "单次查询上限", slider: "模拟行情查询的报价", sliderWithin: "在单次查询上限内。", sliderOutside: "已拒绝。报价超过上限。", sliderTransaction: "单次查询上限", sliderDaily: "每日上限", within: "在单次查询限额内", denied: "超出单次查询上限，已拒绝", quoted: "报价",
    accounting: "已支付的费用和为待付款项预留的金额，都会占用预算。", accountingLink: "了解支出限额", accountingEnd: "。",
  },
  product: {
    title: ["一个钱包，", "多个 Agent 共用。"],
    body: "把 Codex、Claude Code 和 Grok CLI 接到 Mac 上的 Yosh。每个 Agent 都有自己的身份，你在同一份账单上就能看到它们的购买记录。",
    controls: [
      { title: "按需接入", copy: "安装时选中你使用的本机 Agent。它们共用同一套 Yosh 和钱包。" },
      { title: "分别授权", copy: "为每个 Agent 选定可购买的 API、每笔可花的金额，以及授权何时到期。" },
      { title: "一起查账", copy: "想知道某个 API 是谁买的，可以直接问已接入的 Agent。在 ChatGPT 中，Dot 也能通过私有连接读取同一份主网账单。" },
    ],
  },
  control: {
    title: ["看一次 API 购买", "如何完成。"],
    body: "Codex 找到 Agent402 的行情 API，花 0.001 USDC 购买一次调用，拿到 BTC、ETH 和 SOL 的报价。Claude Code 能看到这笔收据，再买一次则需要自己的授权。",
    clipsLabel: "购买演示步骤", clips: ["找到行情 API", "确认消费授权", "核对两笔收据"],
    videoCaption: "购买流程演示 · Codex 与 Claude Code", videoAria: "Codex 与 Claude Code 各自获得授权，付费调用 Agent402 行情 API，并在共享账单里核对收据", videoUnsupported: "你的浏览器无法播放此视频。", videoType: "演示",
  },
  getStarted: { downloadLabel: "在 Mac 上安装" },
  security: {
    title: ["钱包密钥", "留在你的 Mac 上。"],
    body: "Yosh 将密钥保存在 macOS 钥匙串。Agent 向 Yosh 请求购买 API，由你的 Mac 核对报价并签名。",
    link: "查看购买指南", agentCannot: "签名前，Yosh 核对三件事",
    boundaries: ["请求的 API 与这个 Agent 的授权一致。", "报价在授权额度和账户当日剩余额度之内。", "授权仍在有效期内，且支付已启用。"],
  },
  activity: {
    title: ["花 0.001 USDC，", "Codex 买到了什么？"],
    body: "Codex 向 Agent402 发起一次付费查询，拿到了三个币种当时的美元价格。BTC 为 81,127 美元，ETH 为 2,447.84 美元，SOL 为 108.92 美元。",
    region: "已核实的真实购买记录", caption: "2026 年 10 月 8 日 · Solana 主网 · x402",
    headers: ["购买内容", "数据费", "付款", "交付"], item: "Agent402 行情快照", buyer: "由 Codex 购买", paid: "已确认", delivered: "已收到三条行情",
    asOf: "商家返回的历史行情，数据时间为北京时间 2026 年 10 月 8 日 23:45:28。", source: "查看原始行情与付款记录",
  },
  permissionLayer: {
    title: ["用 Solana 上的 USDC", "购买付费 API。"],
    body: "Yosh 支持 x402 和 MPP Solana Charge。使用 MPP 时，你还可以在确认授权时设定本次授权允许的 SOL 网络费上限。",
    diagram: "Agent 请求购买 API，Yosh 核对授权和报价，再通过 x402 或 MPP Solana Charge 付款。",
    agent: "Agent 请求购买 API", layer: "核对授权与报价", payment: "x402 / MPP Solana Charge",
  },
  docs: {
    title: ["为你的 Agent", "接入 Yosh。"],
    body: "先在 Mac 上安装 Yosh，再按你使用的 Agent 选择接入指南。",
    guides: [
      { title: "在 Mac 上安装", description: "获取预览版、选择 Agent，或从测试网开始。" },
      { title: "连接本机 Agent", description: "接入 Codex、Claude Code 或 Grok CLI。" },
      { title: "在 ChatGPT 中查账", description: "用私有插件和通道，把 Dot 配对到本机 Yosh。" },
      { title: "完成一笔购买", description: "审阅报价、设置授权，并查看 API 是否交付。" },
    ],
  },
  roadmap: {
    title: ["在一台新 Mac 上", "开始使用 Yosh。"],
    body: "现在就能在新 Mac 上用测试资金走完流程。下一步是让首次使用者也能直接从安装入口配置主网钱包。",
    planned: "预览版已提供", exploring: "后续计划",
    plannedItems: ["配置独立的测试网钱包", "接入已有的 Yosh 主网钱包和支出配置"],
    exploringItems: ["首次主网钱包配置", "插件公开上架"],
  },
  faq: {
    title: ["接入前，", "你可能想知道。"],
    body: "哪些 Agent 可以共用账户？怎样限定每笔支出？Dot 能看到什么？",
    indexLabel: "常见问题", viewAll: "查看常见问题", backHome: "返回 Yosh", sourceLink: "Yosh 源码仓库", questions: [
      { question: "我的 Agent 可以购买哪些 API？", answer: "把想用的付费 API 地址交给 Agent。Yosh 可以检查该服务是否提供兼容的 x402 或 MPP Solana Charge 报价。你审阅具体 API、确认额度后，才会给这个 Agent 消费权限。首页的行情数据就是一个实例。" },
      { question: "每个 Agent 都要单独安装 Yosh 吗？", answer: "在 Mac 上安装一套 Yosh，再选中要接入的本机 Agent 即可。Codex、Claude Code 和 Grok CLI 可以共用钱包和购买记录，每个连接都有独立的身份和权限。" },
      { question: "还没有 Yosh 主网钱包，能先试用吗？", answer: "可以。按本地安装指南的 Devnet 步骤创建独立的测试钱包。预览版的主网购买需要已有的 Yosh 钱包和支出配置。" },
      { id: "faq-security", question: "钱包密钥由谁保管？", answer: "密钥保存在你的 macOS 钥匙串。Yosh 核对授权和报价后在本机签名，Agent 收到购买结果。" },
      { question: "Agent 购买 API 前需要什么授权？", answer: "在本机授权页选择 Agent 和 API，设置总额度、单笔上限和有效期。购买还须符合账户的每日额度。使用 MPP Solana Charge 时，还需确认 SOL 网络费上限。" },
      { question: "ChatGPT 里的 Dot 可以做什么？", answer: "经你确认，私有插件可以读取主网消费账单。这个配对只有查账权限，你可以随时撤销。查询时，Mac、本机 Yosh 和通道客户端都需要在线。" },
      { question: "共享账单能看到哪些信息？", answer: "可以问哪一个 Agent 在什么时候向哪个商家购买了什么 API，以及花了多少钱。付款与交付分别记录，便于核对 API 是否返回了结果。" },
      { question: "查到别的 Agent 买过一个 API，我也可以使用吗？", answer: "账单会显示已购买的内容。再次发起付费调用，需要为提出请求的 Agent 单独授权。已购服务能否继续使用，要看商家实际交付的权益。" },
      { question: "付款状态还没确定，怎么办？", answer: "先用原购买编号查状态。可以重复查询同一笔记录。恢复支付需要单独指令，以便核对原交易。" },
      { question: "在哪里查看实现？", answer: "{source} 提供产品源码、本地安装指南与 Agent 接入说明。" },
    ],
  },
  closing: { statement: ["下一次需要付费数据时，", "就从你常用的 Agent 开始。"], copyright: "© 2026 Yosh" },
};

export default zh;
