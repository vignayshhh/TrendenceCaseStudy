/**
 * Automated Node Component
 *
 * Visual representation of an automated node.
 * Automated nodes represent system-triggered actions like sending emails or generating documents.
 */

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { Zap } from "lucide-react";
import { WorkflowNodeData } from "../types";
import { NodeValidationBadge } from "./NodeValidationBadge";

const AutomatedNode = ({ id, data, selected }: NodeProps<WorkflowNodeData>) => {
  const config = data.config;

  return (
    <div
      className={`relative px-4 py-3 rounded-lg border-2 min-w-[180px] transition-all ${
        selected
          ? "border-blue-500 bg-blue-50 shadow-lg"
          : "border-orange-300 bg-orange-50 hover:border-orange-400"
      }`}
    >
      <NodeValidationBadge nodeId={id} />
      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-orange-500"
      />

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-orange-500"
      />

      {/* Node header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 bg-orange-500 rounded-md">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-sm text-gray-800">Automated</span>
      </div>

      {/* Node content */}
      <div className="text-sm text-gray-600">
        <div className="font-medium">{config.label}</div>
        {config.data.automationLabel && (
          <div className="text-xs text-gray-500 mt-1">
            {config.data.automationLabel}
          </div>
        )}
        {config.data.automationId && (
          <div className="text-xs text-gray-400 mt-1">
            ID: {config.data.automationId}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(AutomatedNode);
