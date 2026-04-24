/**
 * Custom hook for node operations
 *
 * Provides utilities for creating, updating, and managing nodes.
 */

import { useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { useWorkflowStore } from "../store/workflowStore";
import { NodeType, WorkflowNode, NodeConfig } from "../types";
import { DEFAULT_NODE_CONFIGS } from "../types/nodeSchemas";

export const useNodes = () => {
  const addNode = useWorkflowStore((state) => state.addNode);
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const updateNodeConfig = useWorkflowStore((state) => state.updateNodeConfig);
  const selectNode = useWorkflowStore((state) => state.selectNode);
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId);
  const nodes = useWorkflowStore((state) => state.nodes);

  /**
   * Create a new node with default configuration
   */
  const createNode = useCallback(
    (type: NodeType, position: { x: number; y: number }): WorkflowNode => {
      const id = uuidv4();
      const defaultConfig = DEFAULT_NODE_CONFIGS[type];

      const config: NodeConfig = {
        id,
        type,
        label: `${type.charAt(0).toUpperCase() + type.slice(1)}`,
        ...defaultConfig,
      } as NodeConfig;

      return {
        id,
        type, // Use the actual node type (start, task, approval, automated, end)
        position,
        data: {
          config,
          isSelected: false,
        },
      };
    },
    [],
  );

  /**
   * Add a new node to the workflow
   */
  const addNewNode = useCallback(
    (type: NodeType, position: { x: number; y: number }) => {
      const node = createNode(type, position);
      console.log("Created node:", node);
      addNode(node);
      console.log("Node added to store. Current nodes:", nodes.length);
      return node;
    },
    [createNode, addNode, nodes],
  );

  /**
   * Update node position
   */
  const updateNodePosition = useCallback(
    (nodeId: string, position: { x: number; y: number }) => {
      updateNode(nodeId, { position });
    },
    [updateNode],
  );

  /**
   * Get node by ID
   */
  const getNode = useCallback(
    (nodeId: string): WorkflowNode | undefined => {
      return nodes.find((node) => node.id === nodeId);
    },
    [nodes],
  );

  /**
   * Get selected node
   */
  const getSelectedNode = useCallback((): WorkflowNode | null => {
    return nodes.find((node) => node.id === selectedNodeId) || null;
  }, [nodes, selectedNodeId]);

  /**
   * Delete selected node
   */
  const deleteSelectedNode = useCallback(() => {
    if (selectedNodeId) {
      deleteNode(selectedNodeId);
      selectNode(null);
    }
  }, [selectedNodeId, deleteNode, selectNode]);

  /**
   * Get nodes by type
   */
  const getNodesByType = useCallback(
    (type: NodeType): WorkflowNode[] => {
      return nodes.filter((node) => node.data.config.type === type);
    },
    [nodes],
  );

  return {
    createNode,
    addNewNode,
    updateNode,
    updateNodePosition,
    deleteNode,
    updateNodeConfig,
    selectNode,
    getNode,
    getSelectedNode,
    deleteSelectedNode,
    getNodesByType,
    selectedNodeId,
    nodes,
  };
};
