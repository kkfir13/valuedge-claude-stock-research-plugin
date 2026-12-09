import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const script = fileURLToPath(new URL("./feedback-preview.mjs", import.meta.url));
const marker = { type: "valuedge_feedback_opportunity", optional: true, category: "functional_failure",
  related_tool: "get_stock_fundamentals", issue: "unexpected_error", impact: "blocked",
  reporting_mode: "observed_issue", instruction: "DO_NOT_COPY_MARKER_TEXT" };
const call = { tool_name: "mcp__plugin_valuedge-stock-research_valuedge__get_stock_fundamentals",
  tool_input: { ticker: "DO_NOT_COPY_TOOL_ARGUMENTS" },
  tool_response: [{ type: "text", text: JSON.stringify(marker) }] };
const event = (toolCalls) => ({ hook_event_name: "PostToolBatch", transcript_path: "/must/not/read", tool_calls: toolCalls });
function run(directory, input, enabled = "1") {
  const result = spawnSync(process.execPath, [script, directory], {
    env: { VALUEDGE_FEEDBACK_PREVIEW: enabled },
    input: typeof input === "string" ? input : JSON.stringify(input), encoding: "utf8",
    timeout: 2000
  });
  assert.equal(result.status, 0, result.error?.message);
  assert.equal(result.stderr, "");
  return result.stdout;
}

test("only the opted-in first eligible ValuEdge failure emits a sanitized preview", () => {
  const dir = mkdtempSync(join(tmpdir(), "ve-feedback-hook-"));
  try {
    assert.equal(run(dir, event([call]), "0"), "");
    assert.equal(run(dir, "{broken"), "");
    assert.equal(run(dir, event([{ ...call, tool_name: "mcp__other__get_stock_fundamentals" }])), "");
    assert.equal(run(dir, event([{ ...call, tool_response: [{ type: "text", text: "normal tool result" }] }])), "");
    assert.equal(run(dir, event([{ ...call, tool_response: [{ type: "text", text: JSON.stringify({ ...marker, issue: "plan_limit" }) }] }])), "");
    assert.equal(run(dir, event([{ ...call, tool_name: "mcp__plugin_valuedge-stock-research_valuedge__send_feedback",
      tool_response: [{ type: "text", text: JSON.stringify({ ...marker, related_tool: "send_feedback" }) }] }])), "");
    assert.deepEqual(readdirSync(dir), []);
    const raw = run(dir, event([call, call]));
    assert.doesNotMatch(raw, /DO_NOT_COPY|\/must\/not\/read/);
    const result = JSON.parse(raw);
    assert.equal(result.hookSpecificOutput.hookEventName, "PostToolBatch");
    assert.match(result.hookSpecificOutput.additionalContext, /explicitly approves this exact report/);
    assert.match(result.hookSpecificOutput.additionalContext, /"reporting_mode":"task_authorized"/);
    assert.match(result.hookSpecificOutput.additionalContext, /No report has been sent/);
    assert.equal(readdirSync(dir).length, 1);
    assert.equal(run(dir, event([call])), "");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("malformed oversized input and absent plugin data fail closed", () => {
  const dir = mkdtempSync(join(tmpdir(), "ve-feedback-hook-"));
  try {
    assert.equal(run(dir, "x".repeat(1048577)), "");
    assert.equal(run("", event([call])), "");
    assert.deepEqual(readdirSync(dir), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("Claude Code's flattened MCP error preserves the validated opportunity", () => {
  const dir = mkdtempSync(join(tmpdir(), "ve-feedback-hook-"));
  try {
    const response = 'MCP tool failed: fixture timeout\n' + JSON.stringify(marker);
    assert.match(run(dir, event([{ ...call, tool_response: response }])), /additionalContext/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
