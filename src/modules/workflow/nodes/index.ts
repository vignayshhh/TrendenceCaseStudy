/**
 * Node Components Registry
 * 
 * Exports all node components and provides a nodeTypes mapping
 * for React Flow configuration.
 */

import StartNode from './StartNode';
import TaskNode from './TaskNode';
import ApprovalNode from './ApprovalNode';
import AutomatedNode from './AutomatedNode';
import EndNode from './EndNode';

// Export individual node components
export { default as StartNode } from './StartNode';
export { default as TaskNode } from './TaskNode';
export { default as ApprovalNode } from './ApprovalNode';
export { default as AutomatedNode } from './AutomatedNode';
export { default as EndNode } from './EndNode';

// Node types mapping for React Flow
export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};
