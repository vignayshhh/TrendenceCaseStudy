/**
 * Task Node Component
 *
 * Visual representation of a task node.
 * Tasks represent manual work items in the workflow.
 */

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { CheckSquare } from "lucide-react";
import { WorkflowNodeData } from "../types";
import { NodeValidationBadge } from "./NodeValidationBadge";

const TaskNode = ({ id, data, selected }: NodeProps<WorkflowNodeData>) => {
  const config = data.config;

  return (
    <div
      className={`relative px-4 py-3 rounded-lg border-2 min-w-[180px] transition-all ${
        selected
          ? "border-blue-500 bg-blue-50 shadow-lg"
          : "border-blue-300 bg-blue-50 hover:border-blue-400"
      }`}
    >
      <NodeValidationBadge nodeId={id} />
      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-blue-500"
      />

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-blue-500"
      />

      {/* Node header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 bg-blue-500 rounded-md">
          <CheckSquare className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-sm text-gray-800">Task</span>
      </div>

      {/* Node content */}
      <div className="text-sm text-gray-600">
        <div className="font-medium">{config.label}</div>
        {config.data.title && (
          <div className="text-xs text-gray-500 mt-1">{config.data.title}</div>
        )}
        {config.data.assignee && (
          <div className="text-xs text-gray-400 mt-1">
            Assigned to: {config.data.assignee}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(TaskNode);
