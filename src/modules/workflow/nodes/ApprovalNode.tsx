/**
 * Approval Node Component
 *
 * Visual representation of an approval node.
 * Approval nodes represent decision points requiring human approval.
 */

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { ShieldCheck } from "lucide-react";
import { WorkflowNodeData } from "../types";
import { NodeValidationBadge } from "./NodeValidationBadge";

const ApprovalNode = ({ id, data, selected }: NodeProps<WorkflowNodeData>) => {
  const config = data.config;

  return (
    <div
      className={`relative px-4 py-3 rounded-lg border-2 min-w-[180px] transition-all ${
        selected
          ? "border-blue-500 bg-blue-50 shadow-lg"
          : "border-purple-300 bg-purple-50 hover:border-purple-400"
      }`}
    >
      <NodeValidationBadge nodeId={id} />
      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-purple-500"
      />

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-purple-500"
      />

      {/* Node header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 bg-purple-500 rounded-md">
          <ShieldCheck className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-sm text-gray-800">Approval</span>
      </div>

      {/* Node content */}
      <div className="text-sm text-gray-600">
        <div className="font-medium">{config.label}</div>
        {config.data.approver && (
          <div className="text-xs text-gray-500 mt-1">
            Approver: {config.data.approver}
          </div>
        )}
        {config.data.approvalType && (
          <div className="text-xs text-gray-400 mt-1">
            Type: {config.data.approvalType}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(ApprovalNode);
