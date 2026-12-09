# Optional feedback preview for Claude Code

This pilot is separate from the ValuEdge connector in the Claude web directory and is off unless you set it up. It needs Claude Code with command hooks and the PostToolBatch event, Node.js on your PATH, and the ValuEdge Claude Code plugin loaded and connected. There is no hook registered by a default plugin install.

1. Create a private local state directory for ValuEdge feedback. The script stores only an empty UTC-date marker there to limit offers and removes its own markers older than seven days.
2. In [hook-settings.example.json](hook-settings.example.json), set both paths: the absolute path to the script in a checkout you trust, and the absolute path to that state directory. Add the PostToolBatch entry to your personal Claude Code settings without replacing existing hooks. Use a version that supports command hooks in exec form.
3. Start an interactive Claude Code session with `VALUEDGE_FEEDBACK_PREVIEW=1` in its environment. Remove the setting or unset the environment variable to opt out. Do not enable this pilot in unattended jobs.

The script looks for a failure marker from the installed ValuEdge plugin. Routine successes, expected limits, missing markers and other tools are ignored. It uses no network or transcript files, does not log inputs, and emits a generic draft for Claude at most once per UTC date. The script itself never sends a report. Report submission is a separate, user-approved call to the existing ValuEdge tool with a fixed structured payload. The host and existing ValuEdge connection permissions still apply. This preview does not change separately enabled automatic reporting on the server.

No production failure or customer report is needed to test the script. Run `node --test scripts/feedback-preview.test.mjs` from the repository root.
