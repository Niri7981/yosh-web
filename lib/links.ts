export const primaryChapters = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Docs", href: "#docs" },
  { label: "Roadmap", href: "#roadmap" },
] as const;

export const previewVersion = "0.2.20";
const repository = "https://github.com/Niri7981/Yosh";
const guides = `${repository}/blob/main/docs/guides`;

export const sourceLinks = {
  installer: "/mac.sh",
  pluginDownload: `/downloads/yosh-${previewVersion}-macos-installer.2.zip`,
  pluginChecksum: `/downloads/yosh-${previewVersion}-macos-installer.2.zip.sha256`,
  github: repository,
  githubProfile: "https://github.com/Niri7981",
  xProfile: "https://x.com/nirimyq",
  installation: `${guides}/local-install.md`,
  mcp: `${guides}/host-plugins.md`,
  dot: `${guides}/host-plugins.md#dot-in-chatgpt`,
  architecture: `${repository}/tree/main/docs`,
  download: "https://github.com/Niri7981/Yosh/releases/download/v0.1.0-beta/Yosh-0.1.0-beta-arm64.dmg",
  release: "https://github.com/Niri7981/Yosh/releases/tag/v0.1.0-beta",
};
