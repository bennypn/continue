import {
  ChevronDownIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { Tool } from "core";
import { BUILT_IN_GROUP_NAME } from "core/tools/builtIn";
import { useMemo, useState } from "react";
import ToggleSwitch from "../../../components/gui/Switch";
import { ToolTip } from "../../../components/gui/Tooltip";
import { Card } from "../../../components/ui";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import {
  setEnabledToolsPolicy,
  toggleToolGroupSetting,
} from "../../../redux/slices/uiSlice";
import { ToolPolicyItem } from "./ToolPolicyItem";

interface ToolPoliciesGroupProps {
  showIcon: boolean;
  groupName: string;
  displayName: string;
  allToolsOff: boolean;
  duplicateDetection: Record<string, boolean>;
}

export function ToolPoliciesGroup({
  showIcon,
  groupName,
  displayName,
  allToolsOff,
  duplicateDetection,
}: ToolPoliciesGroupProps) {
  const dispatch = useAppDispatch();
  const [isExpanded, setIsExpanded] = useState(false);
  const [confirmAutomatic, setConfirmAutomatic] = useState(false);
  const mode = useAppSelector((state) => state.session.mode);

  const availableTools = useAppSelector(
    (state) => state.config.config.tools as Tool[],
  );
  const tools = useMemo(() => {
    return availableTools.filter((t) => t.group === groupName);
  }, [availableTools, groupName]);

  const toolGroupSettings = useAppSelector(
    (state) => state.ui.toolGroupSettings,
  );
  const toolSettings = useAppSelector((state) => state.ui.toolSettings);
  const isGroupEnabled = useMemo(() => {
    return toolGroupSettings[groupName] !== "exclude";
  }, [toolGroupSettings, groupName]);

  const { enabledCount, totalCount } = useMemo(() => {
    const total = tools.length;
    const enabled = tools.filter(
      (tool) => toolSettings[tool.function.name] !== "disabled",
    ).length;
    return { enabledCount: enabled, totalCount: total };
  }, [tools, toolSettings]);

  const badgeText = useMemo(() => {
    if (enabledCount === totalCount) {
      return totalCount.toString();
    }
    return `${enabledCount}/${totalCount}`;
  }, [enabledCount, totalCount]);

  return (
    <Card className="flex flex-1 flex-col p-0">
      <div
        className="flex cursor-pointer items-center justify-between gap-3 rounded px-2 py-2 hover:bg-gray-50 hover:bg-opacity-5"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <ChevronDownIcon
            className={`text-description h-3 w-3 transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
          <div className="flex items-center gap-2">
            {showIcon && (
              <WrenchScrewdriverIcon className="h-4 w-4 flex-shrink-0" />
            )}
            <span className="text-sm font-semibold">{displayName}</span>
            <div className="flex h-5 min-w-5 items-center justify-center rounded-md bg-gray-600 px-1 text-xs font-medium text-white">
              {badgeText}
            </div>
          </div>
        </div>
        <ToolTip
          content={
            allToolsOff
              ? "Tools disabled in current mode"
              : isGroupEnabled
                ? `Disable all tools in ${groupName} group`
                : `Enable all tools in ${groupName} group`
          }
        >
          <div>
            <ToggleSwitch
              isToggled={isGroupEnabled}
              onToggle={() => dispatch(toggleToolGroupSetting(groupName))}
              text=""
              size={10}
              disabled={allToolsOff}
            />
          </div>
        </ToolTip>
      </div>

      {isExpanded && (
        <div className="mt-3 space-y-1 pl-2">
          {groupName === BUILT_IN_GROUP_NAME && (
            <div className="space-y-2 px-2 pb-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="cursor-pointer rounded border px-2 py-1 text-xs disabled:opacity-50"
                  disabled={allToolsOff || !isGroupEnabled || mode !== "agent"}
                  onClick={() => setConfirmAutomatic(true)}
                >
                  Automatic for enabled tools
                </button>
                <button
                  type="button"
                  className="cursor-pointer rounded border px-2 py-1 text-xs disabled:opacity-50"
                  disabled={allToolsOff || !isGroupEnabled}
                  onClick={() => {
                    setConfirmAutomatic(false);
                    dispatch(
                      setEnabledToolsPolicy({
                        tools: tools.map((tool) => ({
                          name: tool.function.name,
                          defaultPolicy: tool.defaultToolPolicy,
                        })),
                        policy: "allowedWithPermission",
                      }),
                    );
                  }}
                >
                  Ask First for enabled tools
                </button>
              </div>
              {confirmAutomatic && (
                <div className="space-y-2 text-xs" role="alert">
                  <p>
                    Enabled built-in tools may edit files and execute terminal
                    commands without further approval. Excluded tools remain
                    excluded. Automatic mode is not a sandbox.
                  </p>
                  <button
                    type="button"
                    className="rounded border px-2 py-1"
                    disabled={
                      allToolsOff || !isGroupEnabled || mode !== "agent"
                    }
                    onClick={() => {
                      dispatch(
                        setEnabledToolsPolicy({
                          tools: tools.map((tool) => ({
                            name: tool.function.name,
                            defaultPolicy: tool.defaultToolPolicy,
                          })),
                          policy: "allowedWithoutPermission",
                        }),
                      );
                      setConfirmAutomatic(false);
                    }}
                  >
                    Confirm Automatic
                  </button>
                  <button
                    type="button"
                    className="ml-2 rounded border px-2 py-1"
                    onClick={() => setConfirmAutomatic(false)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
          {tools.map((tool) => (
            <ToolPolicyItem
              key={tool.uri + tool.function.name}
              tool={tool}
              duplicatesDetected={duplicateDetection[tool.function.name]}
              isGroupEnabled={isGroupEnabled}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
