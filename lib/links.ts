export const primaryChapters = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Docs", href: "#docs" },
  { label: "Roadmap", href: "#roadmap" },
] as const;

export const previewVersion = "0.2.20";
const repository = "https://github.com/Niri7981/Yosh";
const previewTag = `v${previewVersion}-preview`;
const previewAssets = `${repository}/releases/download/${previewTag}`;
const guides = `${repository}/blob/main/docs/guides`;

export const sourceLinks = {
  installer: `${previewAssets}/install-yosh.sh`,
  pluginDownload: `${previewAssets}/yosh-local-dev.zip`,
  pluginChecksum: `${previewAssets}/yosh-local-dev.zip.sha256`,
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
