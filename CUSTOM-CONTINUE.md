# Custom Continue — approval and validation

This fork retains the upstream extension identity. Install only in a test VS Code profile first; disable automatic extension updates for that profile to avoid replacement by the Marketplace version.

## Setup

Open Continue configuration → tool policies → expand Built-in Tools. Use **Automatic for enabled tools** and confirm once, or restore **Ask First for enabled tools**. Excluded tools stay excluded. New tools retain their defaults; MCP policies are unchanged. Edit diffs are automatically accepted only for active agent edits whose individual tool policy is Automatic.

Optional local configuration: `%USERPROFILE%\.continue\terminal-approval.json` on Windows (or `CONTINUE_GLOBAL_DIR` when set):

```json
{
  "mode": "allowlist",
  "allow": ["git status", "git diff", "go version", "go test ./..."],
  "deny": ["git push --force"]
}
```

Set Run Terminal Command to Automatic for the allowlist to take effect. Exact whole-command matching after outer whitespace trimming; no regex, prefixes, wildcard expansion or case folding. Deny entries override allow entries. Unlisted commands ask first in allowlist mode. Automatic mode (also the default when the file is absent) skips confirmation for commands not classified as critical or explicitly denied. Invalid JSON falls back to manual approval. The built-in security classifier is heuristic and this is not a sandbox. Exact deny entries do not block equivalent spellings or nested commands. A command already approved may run even if the policy changes before execution. Use only trusted workspaces and approved models; do not use Automatic with sensitive or production credentials.

## Windows validation

The custom Windows workflow builds a win32-x64 VSIX, checks core and extension types and runs focused core and GUI tests. Download the artifact from the successful workflow run. No Marketplace publication.

For manual integration validation, use a disposable workspace and separate VS Code user-data and extension directories. Verify:

- Ask First prompts for terminal commands and edit diffs.
- Automatic runs benign commands without Ctrl+Enter and accepts agent edit diffs.
- Allowlist allows an exact entry and prompts for a different command.
- Denylist blocks a harmless test command listed in both lists without executing it.
- Excluded tools remain unavailable after bulk policy changes and restart.
- Canceled edits cannot be auto-accepted.
- Ollama agent completes successive tool calls.
- Config profiles remain available when one directory cannot be read.

Do not merge or deploy until CI and manual integration checks pass. Roll back by uninstalling the test VSIX and restoring the previous extension and configuration.
