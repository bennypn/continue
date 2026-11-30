import { describe, expect, it } from "vitest";
import {
  applyTerminalApprovalRules,
  parseTerminalApprovalRules,
} from "./terminalApprovalRules";

describe("terminal approval rules", () => {
  const automatic = "allowedWithoutPermission";
  const ask = "allowedWithPermission";
  const rules = parseTerminalApprovalRules(
    JSON.stringify({
      mode: "allowlist",
      allow: ["go test ./...", "git status"],
      deny: ["git status"],
    }),
  );

  it("allows exact approved commands only", () => {
    expect(
      applyTerminalApprovalRules(automatic, ask, "go test ./...", rules),
    ).toBe(automatic);
    expect(
      applyTerminalApprovalRules(
        automatic,
        ask,
        "go test ./...; echo extra",
        rules,
      ),
    ).toBe(ask);
  });

  it("prioritizes deny, disabled and manual policies", () => {
    expect(
      applyTerminalApprovalRules(automatic, automatic, "git status", rules),
    ).toBe("disabled");
    expect(
      applyTerminalApprovalRules(automatic, "disabled", "go test ./...", rules),
    ).toBe("disabled");
    expect(
      applyTerminalApprovalRules("disabled", automatic, "go test ./...", rules),
    ).toBe("disabled");
    expect(
      applyTerminalApprovalRules(ask, automatic, "go test ./...", rules),
    ).toBe(ask);
  });

  it("requires approval for malformed commands", () => {
    expect(applyTerminalApprovalRules(automatic, automatic, "")).toBe(ask);
    expect(applyTerminalApprovalRules(automatic, automatic, undefined)).toBe(
      ask,
    );
  });

  it("rejects invalid rule configuration", () => {
    expect(() => parseTerminalApprovalRules("{")).toThrow();
    expect(() =>
      parseTerminalApprovalRules('{"mode":"allowlist","allow":[42],"deny":[]}'),
    ).toThrow();
    expect(() =>
      parseTerminalApprovalRules('{"mode":"unknown","allow":[],"deny":[]}'),
    ).toThrow();
  });
});
