/**
 * NodeFormPanel Component
 *
 * Side panel for configuring selected nodes.
 * Uses the DynamicForm component to render configuration forms based on node type.
 *
 * Architecture decision: This component is a thin wrapper around DynamicForm
 * that handles node-specific logic and state management.
 */

import { useEffect, useState } from "react";
import { X, Save, Trash2 } from "lucide-react";
import { useWorkflowStore } from "../store/workflowStore";
import { useNodes } from "../hooks/useNodes";
import { NODE_FORM_SCHEMAS } from "../types/nodeSchemas";
import { NodeConfig, NodeType } from "../types";
import DynamicForm from "../../../shared/components/DynamicForm";
import { getAutomations } from "../../api/mockApi";

const NodeFormPanel = () => {
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId);
  const nodes = useWorkflowStore((state) => state.nodes);
  const updateNodeConfig = useWorkflowStore((state) => state.updateNodeConfig);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const selectNode = useWorkflowStore((state) => state.selectNode);
  const { deleteSelectedNode } = useNodes();

  const [automations, setAutomations] = useState<any[]>([]);
  const [formSchema, setFormSchema] = useState<any>(null);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const nodeConfig = selectedNode?.data.config;

  // Load automations for automated nodes
  useEffect(() => {
    if (nodeConfig?.type === "automated") {
      getAutomations().then((data) => {
        setAutomations(data);

        // Update form schema with automation options
        const schema = NODE_FORM_SCHEMAS.automated;
        const automationField = schema.fields.find(
          (f) => f.name === "automationId",
        );
        if (automationField) {
          automationField.options = data.map((a) => ({
            value: a.id,
            label: a.label,
          }));
        }
        setFormSchema(schema);
      });
    }
  }, [nodeConfig?.type]);

  // Load form schema based on node type
  useEffect(() => {
    if (nodeConfig && nodeConfig.type !== "automated") {
      setFormSchema(NODE_FORM_SCHEMAS[nodeConfig.type]);
    }
  }, [nodeConfig]);

  const handleClose = () => {
    selectNode(null);
  };

  const handleSave = (values: Record<string, any>) => {
    if (!selectedNodeId || !nodeConfig) return;

    // Merge values with existing config
    const updatedConfig: NodeConfig = {
      ...nodeConfig,
      ...values,
      data: {
        ...nodeConfig.data,
        ...values,
      },
    };

    updateNodeConfig(selectedNodeId, updatedConfig);
  };

  const handleDelete = () => {
    deleteSelectedNode();
  };

  if (!selectedNode || !nodeConfig || !formSchema) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            Node Configuration
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-500">
          <p className="text-sm">Select a node to configure</p>
        </div>
      </div>
    );
  }

  // Prepare initial values from config
  const initialValues = {
    label: nodeConfig.label,
    ...nodeConfig.data,
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">
          Configure {nodeConfig.type}
        </h2>
        <button
          onClick={handleClose}
          className="p-1 hover:bg-gray-100 rounded-md transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto p-4">
        <DynamicForm
          fields={formSchema.fields}
          initialValues={initialValues}
          onSubmit={handleSave}
          onChange={handleSave}
        />
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 space-y-2">
        <button
          onClick={handleDelete}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete Node
        </button>
      </div>
    </div>
  );
};

export default NodeFormPanel;
