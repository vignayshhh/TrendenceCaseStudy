/**
 * Hook to check if a specific node has validation errors
 * Used by node components to display visual error indicators
 */

import { useMemo } from 'react';
import { useWorkflowStore } from '../store/workflowStore';

export const useNodeValidation = (nodeId: string) => {
  const nodes = useWorkflowStore((state) => state.nodes);
  const edges = useWorkflowStore((state) => state.edges);

  return useMemo(() => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return { hasError: false, message: '' };

    const config = node.data.config;
    const errors: string[] = [];

    // Check if node is disconnected (except start nodes)
    if (config.type !== 'start') {
      const hasIncoming = edges.some((e) => e.target === nodeId);
      if (!hasIncoming) errors.push('No incoming connection');
    }
    if (config.type !== 'end') {
      const hasOutgoing = edges.some((e) => e.source === nodeId);
      if (!hasOutgoing) errors.push('No outgoing connection');
    }

    // Type-specific validation
    if (config.type === 'task' && !config.data.title) {
      errors.push('Task title is required');
    }
    if (config.type === 'automated' && !config.data.automationId) {
      errors.push('Automation is required');
    }

    return {
      hasError: errors.length > 0,
      message: errors.join(', '),
    };
  }, [nodes, edges, nodeId]);
};
