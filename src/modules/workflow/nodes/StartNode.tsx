/**
 * Start Node Component
 *
 * Visual representation of a workflow start node.
 * This is the entry point for any workflow.
 */

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { Play } from "lucide-react";
import { WorkflowNodeData } from "../types";
import { NodeValidationBadge } from "./NodeValidationBadge";

const StartNode = ({ id, data, selected }: NodeProps<WorkflowNodeData>) => {
  const config = data.config;

  return (
    <div
      className={`relative px-4 py-3 rounded-lg border-2 min-w-[180px] transition-all ${
        selected
          ? "border-blue-500 bg-blue-50 shadow-lg"
          : "border-green-500 bg-green-50 hover:border-green-600"
      }`}
    >
      <NodeValidationBadge nodeId={id} />
      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-green-500"
      />

      {/* Node header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 bg-green-500 rounded-md">
          <Play className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-sm text-gray-800">Start</span>
      </div>

      {/* Node content */}
      <div className="text-sm text-gray-600">
        <div className="font-medium">{config.label}</div>
        {config.data.triggerType && (
          <div className="text-xs text-gray-500 mt-1">
            Trigger: {config.data.triggerType}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(StartNode);
