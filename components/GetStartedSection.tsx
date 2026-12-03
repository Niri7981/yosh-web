"use client";

import { useRef, useState } from "react";
import { previewVersion, sourceLinks } from "@/lib/links";
import { useLanguage } from "@/components/LanguageProvider";
import TypedText from "@/components/TypedText";

const commands = `curl -fsSL ${sourceLinks.installer} -o install-yosh.sh && /bin/sh install-yosh.sh`;
const copy = {
  en: {
    eyebrow: "INSTALLATION", title: ["Install on your Mac.", "Connect your agent."],
    body: "Ask your local agent to install Yosh. On a fresh Mac, start with test funds on Devnet. Live payments use an existing Yosh Mainnet wallet and spending settings.",
    version: "Developer preview", download: "Download the ZIP ↓", hash: "SHA-256 checksum ↗",
    manual: "For a manual install, verify and extract the ZIP, then run",
    tabs: ["Ask your agent", "Use Terminal"],
    prompt: `Use the official Yosh installation guide on my Apple Silicon Mac. Check for an existing installation first. Help me connect this local agent and report its connection status. This request covers installation and connection only.\n\n${sourceLinks.installation}`,
    copyPrompt: "Copy installation request", copyCommands: "Copy installer command", copied: "Copied", failed: "Select the instructions below to copy them.",
    promptHelp: "Paste this into a local agent that can run commands on your Mac.",
    terminalHelp: "Run this command in Terminal. The installer checks the ZIP, then asks which installed agents to connect.",
    next: "Choose your first step",
    check: "Use Yosh to show my three most recent purchases. Only read the Mainnet statement.",
    checkLabel: "Already have a Yosh Mainnet wallet? Ask your agent", guide: "Local setup and upgrades ↗", codexGuide: "Full Codex plugin setup ↗",
    boundaryTitle: "Using Dot in ChatGPT", boundary: "A private ChatGPT plugin connects to Yosh through an OpenAI Tunnel. Approve statement access on your Mac and keep it online to read purchases in Dot.",
    dotGuide: "Connect Dot to your statement ↗",
    fresh: "First time using Yosh?", freshNote: "Set up a Devnet wallet on your Mac and try a purchase with test funds.",
    freshGuide: "Start on Devnet ↗",
  },
  zh: {
    eyebrow: "本机安装", title: ["在 Mac 上安装 Yosh。", "接入你的 Agent。"],
    body: "让本机 Agent 帮你安装 Yosh。首次使用可以先在测试网体验。使用真实资金付款，需要已有的 Yosh 主网钱包和支出配置。",
    version: "开发预览版", download: "下载 ZIP 安装包 ↓", hash: "SHA-256 校验值 ↗",
    manual: "手动安装时，校验并解压 ZIP，再进入解压所得目录运行",
    tabs: ["请 Agent 安装", "使用终端"],
    prompt: `请按 Yosh 官方指南，在我的 Apple Silicon Mac 上安装 Yosh。先检查已有的安装，再帮我接入当前本机 Agent，并报告连接状态。本次操作仅限安装与连接。\n\n${sourceLinks.installation}`,
    copyPrompt: "复制安装请求", copyCommands: "复制安装命令", copied: "已复制", failed: "请选中下方指令手动复制。",
    promptHelp: "将这段话粘贴给可以在 Mac 上执行命令的本机 Agent。",
    terminalHelp: "在终端运行这条命令。安装器会校验 ZIP，再让你从已安装的 Agent 中选择要接入的对象。",
    next: "安装后，从这里开始",
    check: "用 Yosh 显示我最近三笔购买记录。本次只读取主网账单。",
    checkLabel: "已有 Yosh 主网钱包？打开新对话查账", guide: "本机安装与升级指南 ↗", codexGuide: "Codex 完整插件安装指南 ↗",
    boundaryTitle: "在 ChatGPT 的 Dot 中查账", boundary: "通过私有 ChatGPT 插件和 OpenAI Tunnel 连接 Yosh。在 Mac 上确认查账权限，并让 Mac 保持在线，就能在 Dot 中查看购买记录。",
    dotGuide: "为 Dot 接入账单 ↗",
    fresh: "第一次使用 Yosh？", freshNote: "先在 Mac 上配置独立的测试网钱包，用测试资金体验一次购买。",
    freshGuide: "从测试网开始 ↗",
  },
};

export default function GetStartedSection() {
  const { locale } = useLanguage();
  const c = copy[locale];
  const [mode, setMode] = useState<"agent" | "terminal">("agent");
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const [fallback, setFallback] = useState("");
  const copyAttempt = useRef(0);
  const [feedbackVersion, setFeedbackVersion] = useState(0);
  const copyLabel = mode === "agent" ? c.copyPrompt : c.copyCommands;

  async function copyInstall() {
    const attempt = ++copyAttempt.current;
    const value = mode === "agent" ? c.prompt : commands;
    try {
      await navigator.clipboard.writeText(value);
      if (attempt !== copyAttempt.current) return;
      setState("copied");
      setFallback("");
    } catch {
      if (attempt !== copyAttempt.current) return;
      setFallback(value);
      setState("failed");
    }
    setFeedbackVersion(attempt);
  }

  return (
    <section className="essay-section plugin-install-section" id="get-started" aria-labelledby="get-started-title">
      <div className="editorial-inset">
        <p className="purchase-flow-eyebrow">{c.eyebrow}</p>
        <div className="plugin-install-grid">
          <div className="section-copy">
            <h2 className="editorial-title" id="get-started-title">{c.title[0]}<br />{c.title[1]}</h2>
            <p className="editorial-body">{c.body}</p>
            <p className="plugin-version">{previewVersion} · {c.version} · Apple Silicon macOS</p>
            <a className="intro-download-button" href={sourceLinks.pluginDownload}>{c.download}</a>
            <a className="plugin-checksum text-link" href={sourceLinks.pluginChecksum} target="_blank" rel="noreferrer">{c.hash}</a>
            <p className="plugin-version">{c.manual} <code>./Install.command --interactive</code>{locale === "zh" ? "。" : "."}</p>
            <a className="plugin-checksum text-link" href={sourceLinks.installation} target="_blank" rel="noreferrer">{c.guide}</a>
            <a className="plugin-checksum text-link" href={`${sourceLinks.mcp}#codex`} target="_blank" rel="noreferrer">{c.codexGuide}</a>
          </div>
          <div className="plugin-install-card">
            <div className="plugin-install-tabs" role="group" aria-label={locale === "zh" ? "安装方式" : "Installation method"}>
              {(["agent", "terminal"] as const).map((value, index) => <button type="button" key={value} aria-pressed={mode === value} onClick={() => { copyAttempt.current++; setMode(value); setState("idle"); setFallback(""); }}>{c.tabs[index]}</button>)}
            </div>
            <div className="plugin-install-content">
              <p className="plugin-method-note">{mode === "agent" ? c.promptHelp : c.terminalHelp}</p>
              <div className="plugin-instructions">
                {mode === "agent" ? (
                  <p className="plugin-agent-prompt"><TypedText className="plugin-command-text" text={c.prompt} speed={9} /></p>
                ) : (
                  <pre className="plugin-code"><code><TypedText className="plugin-command-text" text={commands} speed={3} /></code></pre>
                )}
                <button type="button" className="plugin-command-copy" aria-label={copyLabel} onClick={copyInstall}>
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
              <p className="plugin-copy-status" role="status">
                {state === "copied" ? <TypedText className="plugin-command-status" text={c.copied} play={feedbackVersion} /> : state === "failed" ? c.failed : ""}
              </p>
              {fallback && <textarea className="plugin-copy-fallback" aria-label={copyLabel} readOnly value={fallback} onFocus={(event) => event.currentTarget.select()} />}
              <div className="plugin-next">
                <h3>{c.next}</h3>
                <span className="plugin-message-label">{c.fresh}</span>
                <p>{c.freshNote} <a className="text-link" href={`${sourceLinks.installation}#start-in-devnet-on-a-fresh-mac`} target="_blank" rel="noreferrer">{c.freshGuide}</a></p>
                <span className="plugin-message-label">{c.checkLabel}</span>
                <p className="plugin-first-message">{c.check}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="plugin-install-boundary">
          <h3>{c.boundaryTitle}</h3>
          <p>{c.boundary}</p>
          <a className="text-link" href={sourceLinks.dot} target="_blank" rel="noreferrer">{c.dotGuide}</a>
        </div>
      </div>
    </section>
  );
}
