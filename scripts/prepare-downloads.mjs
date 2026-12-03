import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { copyFile, mkdtemp, readFile, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = fileURLToPath(new URL("../", import.meta.url));
const downloads = join(root, "public", "downloads");
const release = "https://github.com/Niri7981/Yosh/releases/download/installers-2026-12-03";
const archives = [
  "yosh-0.2.20-macos-installer.1.zip",
  "yosh-0.2.20-macos-installer.2.zip",
  "yosh-0.2.23-portable.1-windows.zip",
  "yosh-0.2.23-portable.1-windows-installer.2.zip",
  "yosh-0.2.23-portable.1-windows-installer.3.zip",
];
const npmPackage = "yosh-portable-installer-0.2.23-portable.1.tgz";
const npmDigest = "94aa9dd79369951f5df9e0f3b73e972a0fd10302c330bcf209dc1b22c235e5a1";

async function digest(file) {
  const hash = createHash("sha256");
  try {
    for await (const chunk of createReadStream(file)) hash.update(chunk);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  return hash.digest("hex");
}

const stage = await mkdtemp(join(root, ".installer-download-"));
async function prepare(name, expected, copyFrom) {
  const target = join(downloads, name);
  if (await digest(target) === expected) return;
  const temporary = join(stage, name);
  if (copyFrom) {
    await copyFile(join(downloads, copyFrom), temporary);
  } else {
    console.log(`Downloading ${name}`);
    await run("curl", [
      "-q", "--fail", "--silent", "--show-error", "--location",
      "--proto", "=https", "--proto-redir", "=https",
      "--connect-timeout", "15", "--max-time", "600", "--retry", "2",
      "--output", temporary, `${release}/${name}`,
    ]);
  }
  if (await digest(temporary) !== expected) {
    throw new Error(`Checksum mismatch for ${name}`);
  }
  await rename(temporary, target);
}

try {
  for (const name of archives) {
    const record = await readFile(join(downloads, name + ".sha256"), "utf8");
    const [expected, filename] = record.trim().split(/\s+/);
    if (filename !== name || !/^[a-f0-9]{64}$/.test(expected)) {
      throw new Error(`Invalid checksum record for ${name}`);
    }
    await prepare(name, expected);
  }
  await prepare(npmPackage, npmDigest);
  await prepare("yosh.tgz", npmDigest, npmPackage);
} finally {
  await rm(stage, { recursive: true, force: true });
}
