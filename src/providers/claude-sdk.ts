import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Failure } from "../protocol/session.ts";
import { UNSAFE_NAME_RE } from "../ui/format.ts";
import { CLAUDE_SDK_VERSION } from "./errors.ts";

const SDK = "@anthropic-ai/claude-agent-sdk";
const ROOT = resolve(import.meta.dirname, "../..");

export async function loadClaudeSdk() {
  try {
    const manifest = new URL("package.json", import.meta.resolve(SDK));
    const { name, version } = JSON.parse(readFileSync(manifest, "utf8"));
    if (name !== SDK || version !== CLAUDE_SDK_VERSION) return null;
    const sdk = await import("@anthropic-ai/claude-agent-sdk");
    return typeof sdk.query === "function" ? sdk : null;
  } catch {
    return null;
  }
}

const quote = (value: string) => (/^[\w./-]+$/.test(value) ? value : `'${value.replaceAll("'", "'\\''")}'`);

function reinstall() {
  if (
    UNSAFE_NAME_RE.test(ROOT) ||
    !existsSync(join(ROOT, "package-lock.json")) ||
    !existsSync(join(ROOT, "src/cli.ts"))
  )
    return "Reinstall rexy from a Git checkout of jschll/rexy.";
  return `Run \`cd ${quote(ROOT)} && npm ci && npm run build\`.`;
}

export function claudeSdkRepair() {
  return `Could not load ${SDK}@${CLAUDE_SDK_VERSION}. ${reinstall()}`;
}

export function missingClaudeSdk(worker = "claude"): Failure {
  const pane =
    UNSAFE_NAME_RE.test(worker) || worker.includes(".") || worker.startsWith("-") || worker === "stack"
      ? "Or set this worker's transport to pane in the rexy config."
      : `Or run \`rexy config set ${quote(`${worker}.transport`)} pane\`.`;
  return {
    class: "not_installed",
    code: "claude_sdk_import",
    retryable: false,
    message: `${claudeSdkRepair()} ${pane}`,
  };
}
