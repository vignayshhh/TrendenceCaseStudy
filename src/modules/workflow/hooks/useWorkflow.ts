/**
 * Custom hook for workflow operations
 * 
 * Provides high-level workflow operations like validation,
 * serialization, and utility functions.
 */

import { useCallback } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import {
  WorkflowGraph,
  ValidationResult,
  ValidationError,
  WorkflowNode,
} from '../types';

export const useWorkflow = () => {
  const nodes = useWorkflowStore((state) => state.nodes);
  const edges = useWorkflowStore((state) => state.edges);
  const resetGraph = useWorkflowStore((state) => state.resetGraph);
  const saveToHistory = useWorkflowStore((state) => state.saveToHistory);
  const undo = useWorkflowStore((state) => state.undo);
  const redo = useWorkflowStore((state) => state.redo);
  const historyIndex = useWorkflowStore((state) => state.historyIndex);
  const history = useWorkflowStore((state) => state.history);

  /**
   * Validate the workflow graph
   * Checks for: start node, end node, disconnected nodes, cycles
   */
  const validateWorkflow = useCallback((): ValidationResult => {
    const errors: ValidationError[] = [];

    // Check for start node
    const startNode = nodes.find((node) => node.data.config.type === 'start');
    if (!startNode) {
      errors.push({
        type: 'missing_start',
        message: 'Workflow must have a start node',
      });
    }

    // Check for end node
    const endNode = nodes.find((node) => node.data.config.type === 'end');
    if (!endNode) {
      errors.push({
        type: 'missing_end',
        message: 'Workflow must have an end node',
      });
    }

    // Check for disconnected nodes (except start node which has no incoming edges)
    const nodeIds = new Set(nodes.map((n) => n.id));
    const connectedNodeIds = new Set<string>();
    
    edges.forEach((edge) => {
      connectedNodeIds.add(edge.source);
      connectedNodeIds.add(edge.target);
    });

    nodes.forEach((node) => {
      if (node.data.config.type !== 'start' && !connectedNodeIds.has(node.id)) {
        errors.push({
          type: 'disconnected_nodes',
          nodeId: node.id,
          message: `Node "${node.data.config.label}" is disconnected`,
        });
      }
    });

    // Basic cycle detection using DFS
    const hasCycle = detectCycle(nodes, edges);
    if (hasCycle) {
      errors.push({
        type: 'cycle',
        message: 'Workflow contains cycles',
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }, [nodes, edges]);

  /**
   * Serialize workflow to JSON for API/export
   */
  const serializeWorkflow = useCallback((): string => {
    const graph: WorkflowGraph = { nodes, edges };
    return JSON.stringify(graph, null, 2);
  }, [nodes, edges]);

  /**
   * Deserialize workflow from JSON
   */
  const deserializeWorkflow = useCallback((json: string): WorkflowGraph => {
    try {
      return JSON.parse(json);
    } catch (error) {
      console.error('Failed to deserialize workflow:', error);
      return { nodes: [], edges: [] };
    }
  }, []);

  /**
   * Check if undo is available
   */
  const canUndo = historyIndex > 0;

  /**
   * Check if redo is available
   */
  const canRedo = historyIndex < history.length - 1;

  return {
    nodes,
    edges,
    validateWorkflow,
    serializeWorkflow,
    deserializeWorkflow,
    resetGraph,
    saveToHistory,
    undo,
    redo,
    canUndo,
    canRedo,
  };
};

/**
 * Detect cycles in the workflow graph using DFS
 */
function detectCycle(
  nodes: WorkflowNode[],
  edges: { source: string; target: string }[]
): boolean {
  const adjacencyList = new Map<string, string[]>();
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  // Build adjacency list
  nodes.forEach((node) => {
    adjacencyList.set(node.id, []);
  });

  edges.forEach((edge) => {
    const neighbors = adjacencyList.get(edge.source) || [];
    neighbors.push(edge.target);
    adjacencyList.set(edge.source, neighbors);
  });

  // DFS for cycle detection
  function dfs(nodeId: string): boolean {
    visited.add(nodeId);
    recursionStack.add(nodeId);

    const neighbors = adjacencyList.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true;
      } else if (recursionStack.has(neighbor)) {
        return true;
      }
    }

    recursionStack.delete(nodeId);
    return false;
  }

  // Check all nodes
  for (const node of nodes) {
    if (!visited.has(node.id)) {
      if (dfs(node.id)) return true;
    }
  }

  return false;
}
