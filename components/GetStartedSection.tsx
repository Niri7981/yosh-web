"use client";

import { useRef, useState } from "react";
import { previewVersion, sourceLinks } from "@/lib/links";
import { useLanguage } from "@/components/LanguageProvider";
import TypedText from "@/components/TypedText";

const macPipeline = "nscurl https://2049-web.vercel.app/mac.gz | gunzip | sh";
const commands = `sh -o pipefail -c '${macPipeline}'`;
const installOnly = `sh -o pipefail -c '${macPipeline} -s -- --install-only'`;
const copy = {
  en: {
    eyebrow: "INSTALLATION", title: ["Install on your Mac.", "Connect your agent."],
    body: "Install Yosh from Terminal. On a fresh Mac, start with test funds on Devnet. Live payments use an existing Yosh Mainnet wallet and spending settings.",
    version: "Developer preview", download: "Download the ZIP ↓", hash: "SHA-256 checksum ↗",
    manual: "For a manual install, verify and extract the Mac ZIP, then open",
    tabs: ["Ask your agent", "Use Terminal"],
    prompt: `Install Yosh on my Apple Silicon Mac. Check for an existing Yosh installation first. For a fresh install, run \`${installOnly}\`. Use the installed Yosh CLI to connect this agent and report its version and connection status.`,
    copyPrompt: "Copy installation request", copyCommands: "Copy installer command", copied: "Copied", failed: "Select the instructions below to copy them.",
    promptHelp: "Paste this into a local agent that can run commands on your Mac.",
    terminalHelp: "Run this in Terminal, then select the agents you want to connect.",
    next: "Choose your first step",
    check: "Use Yosh to show my three most recent purchases. Only read the Mainnet statement.",
    checkLabel: "Already have a Yosh Mainnet wallet? Ask your agent", guide: "Upgrade an existing installation ↗", codexGuide: "Full Codex plugin setup ↗",
    boundaryTitle: "Using Dot in ChatGPT", boundary: "A private ChatGPT plugin connects to Yosh through an OpenAI Tunnel. Approve statement access on your Mac and keep it online to read purchases in Dot.",
    dotGuide: "Connect Dot to your statement ↗",
    fresh: "First time using Yosh?", freshNote: "Run yosh settings to open Devnet setup on your Mac.",
    freshGuide: "Start on Devnet ↗",
  },
  zh: {
    eyebrow: "本机安装", title: ["在 Mac 上安装 Yosh。", "接入你的 Agent。"],
    body: "打开终端安装 Yosh。首次使用可以先在测试网体验。使用真实资金付款，需要已有的 Yosh 主网钱包和支出配置。",
    version: "开发预览版", download: "下载 ZIP 安装包 ↓", hash: "SHA-256 校验值 ↗",
    manual: "手动安装时，校验并解压 Mac ZIP，然后打开其中的",
    tabs: ["请 Agent 安装", "使用终端"],
    prompt: `请在我的 Apple Silicon Mac 上安装 Yosh。先检查已有的安装。首次安装请执行 \`${installOnly}\`。用安装好的 Yosh 命令接入当前 Agent，并报告版本和连接状态。`,
    copyPrompt: "复制安装请求", copyCommands: "复制安装命令", copied: "已复制", failed: "请选中下方指令手动复制。",
    promptHelp: "将这段话粘贴给可以在 Mac 上执行命令的本机 Agent。",
    terminalHelp: "在终端运行这条命令，然后选择要接入的 Agent。",
    next: "安装后，从这里开始",
    check: "用 Yosh 显示我最近三笔购买记录。本次只读取主网账单。",
    checkLabel: "已有 Yosh 主网钱包？打开新对话查账", guide: "升级已有安装 ↗", codexGuide: "Codex 完整插件安装指南 ↗",
    boundaryTitle: "在 ChatGPT 的 Dot 中查账", boundary: "通过私有 ChatGPT 插件和 OpenAI Tunnel 连接 Yosh。在 Mac 上确认查账权限，并让 Mac 保持在线，就能在 Dot 中查看购买记录。",
    dotGuide: "为 Dot 接入账单 ↗",
    fresh: "第一次使用 Yosh？", freshNote: "运行 yosh settings 打开本机测试网设置。",
    freshGuide: "从测试网开始 ↗",
  },
};

const windowsCommands = "irm https://2049-web.vercel.app/win.ps1 | iex";
const windowsZip = "/downloads/yosh-0.2.23-portable.1-windows-installer.3.zip";

function WindowsInstall() {
  const { locale } = useLanguage();
  const zh = locale === "zh";
  const [feedback, setFeedback] = useState<"idle" | "copied" | "failed">("idle");
  const copyLabel = zh ? "复制 Windows 安装命令" : "Copy Windows install command";

  async function copyCommand() {
    try { await navigator.clipboard.writeText(windowsCommands); setFeedback("copied"); }
    catch { setFeedback("failed"); }
  }
  return (
    <div className="plugin-install-boundary" id="windows">
      <h3>{zh ? "Windows 测试网预览版" : "Windows Devnet preview"}</h3>
      <p>{zh
        ? "在 Windows x64 或 ARM64 上打开 PowerShell 5.1 或更高版本，运行以下命令。安装器自带 Node.js，会检测 Codex，缺少时自动安装 Codex CLI。"
        : "On Windows x64 or ARM64, run this in PowerShell 5.1 or later. The installer includes Node.js and installs Codex CLI if it cannot find Codex."}</p>
      <div className="plugin-instructions">
        <pre className="plugin-code"><code>{windowsCommands}</code></pre>
        <button type="button" className="plugin-command-copy" aria-label={copyLabel} title={copyLabel} onClick={copyCommand}><span aria-hidden="true">↗</span></button>
      </div>
      <p className="plugin-copy-status" role="status">{feedback === "copied" ? (zh ? "已复制" : "Copied") : feedback === "failed" ? (zh ? "请选中上方命令手动复制。" : "Select the command above to copy it manually.") : ""}</p>
      <p>{zh ? "安装后打开新终端，运行" : "After installation, open a new terminal and run"} <code>yosh --version</code>{zh ? " 核对版本。" : " to check the version."}</p>
      <a className="intro-download-button" href={windowsZip} download>{zh ? "手动下载 Windows ZIP ↓" : "Download the Windows ZIP manually ↓"}</a>
      <a className="plugin-checksum text-link" href={windowsZip + ".sha256"} target="_blank" rel="noreferrer">SHA-256 ↗</a>
      <p>{zh ? "使用 ZIP 时，先选择「全部解压」，再双击 " : "For the ZIP, choose “Extract All”, then open "}<code>Install-Windows.cmd</code>{zh ? "。" : "."}</p>
      <p>{zh ? "打开新的 Codex 对话，试着说「用 Yosh 查我的测试网消费状态和最近账单」。" : "In a new Codex chat, ask “Use Yosh to show my Devnet spending status and recent purchases.”"}</p>

    </div>
  );
}

export default function GetStartedSection() {
  const { locale } = useLanguage();
  const c = copy[locale];
  const [mode, setMode] = useState<"agent" | "terminal">("terminal");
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
        <p className="purchase-flow-eyebrow">{c.eyebrow} <a className="text-link" href="#windows">{locale === "zh" ? "Windows 测试网预览版 ↓" : "Windows Devnet preview ↓"}</a></p>
        <div className="plugin-install-grid">
          <div className="section-copy">
            <h2 className="editorial-title" id="get-started-title">{c.title[0]}<br />{c.title[1]}</h2>
            <p className="editorial-body">{c.body}</p>
            <p className="plugin-version">{previewVersion} · {c.version} · Apple Silicon macOS</p>
            <a className="intro-download-button" href={sourceLinks.pluginDownload}>{c.download}</a>
            <a className="plugin-checksum text-link" href={sourceLinks.pluginChecksum} target="_blank" rel="noreferrer">{c.hash}</a>
            <p className="plugin-version">{c.manual} <code>Install.command</code>{locale === "zh" ? "。" : "."}</p>
            <a className="plugin-checksum text-link" href={`${sourceLinks.installation}#upgrade-a-preview`} target="_blank" rel="noreferrer">{c.guide}</a>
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
                <p>{locale === "zh" ? "打开新终端，输入 " : "Open a new terminal and run "}<code>yosh --version</code>{locale === "zh" ? " 查看已安装版本。" : " to check your installed version."}</p>
                <span className="plugin-message-label">{c.fresh}</span>
                <p>{c.freshNote} <a className="text-link" href={`${sourceLinks.installation}#start-in-devnet-on-a-fresh-mac`} target="_blank" rel="noreferrer">{c.freshGuide}</a></p>
                <span className="plugin-message-label">{c.checkLabel}</span>
                <p className="plugin-first-message">{c.check}</p>
              </div>
            </div>
          </div>
        </div>
        <WindowsInstall />
        <div className="plugin-install-boundary">
          <h3>{c.boundaryTitle}</h3>
          <p>{c.boundary}</p>
          <a className="text-link" href={sourceLinks.dot} target="_blank" rel="noreferrer">{c.dotGuide}</a>
        </div>
      </div>
    </section>
  );
}
