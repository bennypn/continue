import { ToolPolicy } from "@continuedev/terminal-security";

export interface TerminalApprovalRules {
  mode: "allowlist" | "automatic";
  allow: string[];
  deny: string[];
}

export function parseTerminalApprovalRules(raw: string): TerminalApprovalRules {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Expected a terminal approval rules object");
  }
  const rules = value as Record<string, unknown>;
  const isCommandList = (list: unknown): list is string[] =>
    Array.isArray(list) && list.every(
      (entry) => typeof entry === "string" && entry.trim().length > 0,
    );
  if (
    (rules.mode !== "allowlist" && rules.mode !== "automatic") ||
    !isCommandList(rules.allow) ||
    !isCommandList(rules.deny)
  ) {
    throw new Error("Invalid terminal approval rules");
  }
  return { mode: rules.mode, allow: rules.allow, deny: rules.deny };
}

export function applyTerminalApprovalRules(
  base: ToolPolicy,
  evaluated: ToolPolicy,
  command: string | null | undefined,
  rules?: TerminalApprovalRules,
): ToolPolicy {
  if (base === "disabled" || evaluated === "disabled") {
    return "disabled";
  }
  if (typeof command !== "string" || !command.trim()) {
    return "allowedWithPermission";
  }
  const normalized = command.trim();
  if (rules?.deny.some((entry) => entry.trim() === normalized)) {
    return "disabled";
  }
  if (base === "allowedWithPermission") {
    return "allowedWithPermission";
  }
  if (rules?.mode === "allowlist") {
    // Exact full-command matches only; no prefix or wildcard expansion.
    return rules.allow.some((entry) => entry.trim() === normalized)
      ? "allowedWithoutPermission"
      : "allowedWithPermission";
  }
  return "allowedWithoutPermission";
}
