/**
 * End Node Component
 *
 * Visual representation of an end node.
 * This marks the termination point of a workflow.
 */

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { Square } from "lucide-react";
import { WorkflowNodeData } from "../types";
import { NodeValidationBadge } from "./NodeValidationBadge";

const EndNode = ({ id, data, selected }: NodeProps<WorkflowNodeData>) => {
  const config = data.config;

  return (
    <div
      className={`relative px-4 py-3 rounded-lg border-2 min-w-[180px] transition-all ${
        selected
          ? "border-blue-500 bg-blue-50 shadow-lg"
          : "border-red-300 bg-red-50 hover:border-red-400"
      }`}
    >
      <NodeValidationBadge nodeId={id} />
      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-red-500"
      />

      {/* Node header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 bg-red-500 rounded-md">
          <Square className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-sm text-gray-800">End</span>
      </div>

      {/* Node content */}
      <div className="text-sm text-gray-600">
        <div className="font-medium">{config.label}</div>
        {config.data.status && (
          <div className="text-xs text-gray-500 mt-1">
            Status: {config.data.status}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(EndNode);
