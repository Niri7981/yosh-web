"use client";

import { useLanguage } from "@/components/LanguageProvider";
import ChapterHeading from "@/components/ChapterHeading";

const copy = {
  zh: {
    eyebrow: "购买流程", title: "让 Codex 查一份 SOL 行情。",
    intro: "假设你想研究 SOL 的价格。你愿意为这家行情 API 的数据花 0.40 测试 USDC，每次最多 0.20，有效期一小时。",
    steps: [
      ["交代任务", "让 Codex 查 SOL 最新价格，用在你的研究笔记里。"],
      ["批准预算", "在 Yosh 的本地页面确认使用哪家 API、每次能花多少、何时到期。"],
      ["取得报价", "Codex 请求最新价格。示例中的 API 为这次查询报价 0.20 测试 USDC。"],
      ["检查额度", "Yosh 检查这份报价是否在你给 Codex 的单笔上限和剩余预算内。"],
      ["支付数据费", "实际购买时，Yosh 预留额度并在本地签名，钱包密钥留在你的设备上。"],
      ["拿到数据", "API 返回行情，Codex 就能引用它。你可以在购买记录里分别查看付款和交付结果。"],
    ],
    boundary: "下面可以试两种报价。如果你暂停新付款，或一小时的授权已到期，即使报价够低也无法购买。",
    cta: "试试这两种报价 →", note: "使用测试金额，无需钱包。",
  },
  en: {
    eyebrow: "How a purchase works", title: "Ask Codex for the price of SOL.",
    intro: "Suppose you’re researching SOL. You give Codex an hour to spend up to 0.40 test USDC at one market data API, with a limit of 0.20 per call.",
    steps: [
      ["Give Codex a task", "Ask for the latest SOL price to use in your research notes."],
      ["Approve a budget", "On Yosh’s local settings page, confirm the API, the spending limits and when permission expires."],
      ["Get a quote", "Codex asks for the latest price. In this example, the API quotes 0.20 test USDC for the lookup."],
      ["Check the price", "Yosh checks the quote against your per-call limit and the budget Codex has left."],
      ["Pay for the data", "For a live purchase, Yosh sets the amount aside and signs locally. Your wallet key stays on your device."],
      ["Use the result", "The API returns the price for Codex to cite. The purchase record shows whether the payment went through and whether the data arrived."],
    ],
    boundary: "Try the two quotes below. Even an affordable quote needs current permission and an unpaused budget.",
    cta: "Try the two quotes →", note: "Uses test amounts and requires no wallet.",
  },
};

export default function PurchaseFlowSection() {
  const { locale } = useLanguage();
  const c = copy[locale];
  return (
    <section className="essay-section purchase-flow-section" id="how-it-works" aria-labelledby="purchase-flow-title">
      <div className="editorial-inset">
        <p className="purchase-flow-eyebrow">{c.eyebrow}</p>
        <ChapterHeading chapter="how-it-works" id="purchase-flow-title" text={c.title} />
        <p className="purchase-flow-intro">{c.intro}</p>
        <ol className="purchase-flow-steps">
          {c.steps.map(([title, body], index) => (
            <li key={title}><span className="purchase-flow-number">0{index + 1}</span><h3>{title}</h3><p>{body}</p></li>
          ))}
        </ol>
        <p className="purchase-flow-boundary">{c.boundary}</p>
        <div className="purchase-flow-actions"><a href="#policy-check">{c.cta}</a><span>{c.note}</span></div>
      </div>
    </section>
  );
}
