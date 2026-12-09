import { readdir, unlink, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";

const MAX_INPUT = 1024 * 1024;
const MAX_MARKER = 4096;
const toolName = /^mcp__plugin_valuedge[-_]stock[-_]research_valuedge__([a-z][a-z0-9_]{0,63})$/;
const stampName = /^valuedge-feedback-preview-(\d{4}-\d{2}-\d{2})$/;
const excluded = new Set(["send_feedback", "get_feedback_permission"]);

function parse(value) {
  if (typeof value !== "string" || value.length > MAX_MARKER) return;
  try { return JSON.parse(value); } catch { return; }
}

function markerIn(blocks, name) {
  return Array.isArray(blocks) && blocks.some((block) => {
    if (block?.type !== "text") return false;
    const marker = parse(block.text);
    return marker?.type === "valuedge_feedback_opportunity" &&
      marker.related_tool === name && marker.optional === true &&
      marker.category === "functional_failure" && marker.issue === "unexpected_error" &&
      marker.impact === "blocked" && marker.reporting_mode === "observed_issue";
  });
}

function draftTool(input) {
  if (input?.hook_event_name !== "PostToolBatch" || !Array.isArray(input.tool_calls)) return;
  for (const call of input.tool_calls) {
    const name = typeof call?.tool_name === "string" && toolName.exec(call.tool_name)?.[1];
    if (!name || excluded.has(name)) continue;
    const response = call.tool_response;
    const parsed = typeof response === "string" ? parse(response) : response;
    const blocks = Array.isArray(parsed) ? parsed : parsed?.content;
    if (markerIn(blocks, name)) return name;
    // Claude Code flattens isError MCP content into a newline-delimited error string.
    if (typeof response === "string" && response.length <= 64 * 1024 &&
      markerIn(response.split("\n").map((text) => ({ type: "text", text })), name)) return name;
  }
}

async function reservePreview(directory, now) {
  if (!directory || !isAbsolute(directory)) return false;
  const date = now.toISOString().slice(0, 10);
  try {
    // Only an empty UTC-date marker is stored. Exclusive creation also covers parallel turns.
    await writeFile(join(directory, "valuedge-feedback-preview-" + date), "", { flag: "wx", mode: 0o600 });
  } catch { return false; }
  const cutoff = new Date(now.getTime() - 7 * 86400000).toISOString().slice(0, 10);
  try {
    for (const file of await readdir(directory)) {
      const day = stampName.exec(file)?.[1];
      if (day && day < cutoff) await unlink(join(directory, file)).catch(() => {});
    }
  } catch { /* Cleanup is optional. */ }
  return true;
}

async function main() {
  if (process.env.VALUEDGE_FEEDBACK_PREVIEW !== "1") return;
  let bytes = 0;
  const chunks = [];
  for await (const chunk of process.stdin) {
    bytes += chunk.length;
    if (bytes > MAX_INPUT) return;
    chunks.push(chunk);
  }
  const name = draftTool(JSON.parse(Buffer.concat(chunks).toString("utf8")));
  if (!name || !await reservePreview(process.argv[2], new Date())) return;
  const additionalContext = [
    "ValuEdge feedback preview (opt-in Claude Code plugin). Finish the user's main task first.",
    "A ValuEdge tool reported a blocking product error during this task. If still relevant and the user has not already declined, offer this sanitized draft once:",
    `“ValuEdge's ${name} tool returned an unexpected error instead of a research result. Send this issue report to ValuEdge?”`,
    "Do not call a feedback tool for this draft unless the user explicitly approves this exact report.",
    "If approved, and only if the existing ValuEdge send_feedback tool is available and the host permits the call, submit a single structured report:",
    JSON.stringify({ category: "functional_failure", related_tool: name, issue: "unexpected_error", impact: "blocked", reporting_mode: "task_authorized" }),
    "The server verifies existing feedback permission. If it denies the request, skip; do not retry, change modes, or ask to enable a permission.",
    "Do not include tool arguments, ticker symbols, account details, transcripts, credentials, or financial data. No report has been sent by this hook."
  ].join(" ");
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolBatch", additionalContext } }));
}

main().catch(() => {}); // A preview must never block research or log tool input.
