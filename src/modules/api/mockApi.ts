/**
 * Mock API layer for workflow simulation
 * 
 * This module simulates backend API calls for:
 * - GET /automations - Retrieve available automation templates
 * - POST /simulate - Execute workflow simulation
 * 
 * Architecture decision: Using mock API instead of real backend
 * for prototype development. In production, this would be replaced
 * with actual HTTP calls to a REST or GraphQL API.
 */

import { Automation, SimulationRequest, SimulationResponse, ExecutionLog, WorkflowNode, WorkflowEdge, NodeType } from '../workflow/types';

/**
 * Mock automation templates
 * In production, this would come from a real backend
 */
export const MOCK_AUTOMATIONS: Automation[] = [
  {
    id: 'send_email',
    label: 'Send Email',
    description: 'Send an email notification to specified recipients',
    params: [
      {
        name: 'to',
        type: 'string',
        required: true,
        description: 'Recipient email address',
      },
      {
        name: 'subject',
        type: 'string',
        required: true,
        description: 'Email subject line',
      },
      {
        name: 'body',
        type: 'string',
        required: true,
        description: 'Email body content',
      },
    ],
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    description: 'Generate a document from a template',
    params: [
      {
        name: 'template',
        type: 'string',
        required: true,
        description: 'Template identifier',
      },
      {
        name: 'recipient',
        type: 'string',
        required: true,
        description: 'Document recipient',
      },
    ],
  },
  {
    id: 'update_crm',
    label: 'Update CRM',
    description: 'Update customer relationship management system',
    params: [
      {
        name: 'recordId',
        type: 'string',
        required: true,
        description: 'CRM record ID',
      },
      {
        name: 'status',
        type: 'string',
        required: true,
        description: 'New status value',
      },
    ],
  },
  {
    id: 'slack_notification',
    label: 'Slack Notification',
    description: 'Send a notification to a Slack channel',
    params: [
      {
        name: 'channel',
        type: 'string',
        required: true,
        description: 'Slack channel name',
      },
      {
        name: 'message',
        type: 'string',
        required: true,
        description: 'Notification message',
      },
    ],
  },
  {
    id: 'calendar_invite',
    label: 'Calendar Invite',
    description: 'Create and send a calendar invitation',
    params: [
      {
        name: 'attendees',
        type: 'string',
        required: true,
        description: 'Comma-separated attendee emails',
      },
      {
        name: 'duration',
        type: 'number',
        required: true,
        description: 'Meeting duration in minutes',
        defaultValue: '30',
      },
    ],
  },
];

/**
 * Simulate GET /automations endpoint
 * Returns available automation templates
 */
export const getAutomations = async (): Promise<Automation[]> => {
  // Simulate network delay
  await delay(300);
  
  return MOCK_AUTOMATIONS;
};

/**
 * Simulate POST /simulate endpoint
 * Executes workflow simulation and returns execution logs
 */
export const simulateWorkflow = async (
  request: SimulationRequest
): Promise<SimulationResponse> => {
  const { graph } = request;
  const { nodes, edges } = graph;

  // Validate graph structure
  if (nodes.length === 0) {
    throw new Error('Workflow has no nodes');
  }

  // Build execution order using topological sort
  const executionOrder = buildExecutionOrder(nodes, edges);

  // Generate execution logs
  const logs: ExecutionLog[] = [];
  const startTime = Date.now();

  for (let i = 0; i < executionOrder.length; i++) {
    const node = executionOrder[i];
    const nodeConfig = node.data.config;
    const nodeType = nodeConfig.type;

    // Simulate node execution with realistic timing
    const startTime = Date.now();
    
    // Add "pending" log
    logs.push({
      id: `log-${i}-pending`,
      nodeId: node.id,
      nodeType,
      nodeLabel: nodeConfig.label,
      timestamp: new Date().toISOString(),
      status: 'pending',
    });

    // Simulate async delay based on node type
    const delayTime = getExecutionDelay(nodeType);
    await delay(delayTime);

    // Add "running" log
    logs.push({
      id: `log-${i}-running`,
      nodeId: node.id,
      nodeType,
      nodeLabel: nodeConfig.label,
      timestamp: new Date().toISOString(),
      status: 'running',
    });

    // Simulate execution result
    const executionResult = simulateNodeExecution(nodeType, nodeConfig);
    const duration = Date.now() - startTime;

    // Add "completed" or "failed" log
    logs.push({
      id: `log-${i}-completed`,
      nodeId: node.id,
      nodeType,
      nodeLabel: nodeConfig.label,
      timestamp: new Date().toISOString(),
      status: executionResult.success ? 'completed' : 'failed',
      duration,
      output: executionResult.output,
      error: executionResult.error,
    });
  }

  const totalExecutionTime = Date.now() - startTime;
  const finalStatus = logs.some(log => log.status === 'failed') ? 'failed' : 'completed';

  return {
    success: finalStatus === 'completed',
    logs,
    executionTime: totalExecutionTime,
    finalStatus,
  };
};

/**
 * Build execution order using topological sort
 * This ensures nodes execute in the correct sequence
 */
function buildExecutionOrder(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): WorkflowNode[] {
  // Build adjacency list
  const adjacencyList = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  nodes.forEach((node) => {
    adjacencyList.set(node.id, []);
    inDegree.set(node.id, 0);
  });

  edges.forEach((edge) => {
    const neighbors = adjacencyList.get(edge.source) || [];
    neighbors.push(edge.target);
    adjacencyList.set(edge.source, neighbors);
    
    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
  });

  // Kahn's algorithm for topological sort
  const queue: string[] = [];
  const result: WorkflowNode[] = [];

  // Find nodes with no incoming edges (start nodes)
  nodes.forEach((node) => {
    if ((inDegree.get(node.id) || 0) === 0) {
      queue.push(node.id);
    }
  });

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    const node = nodes.find((n) => n.id === nodeId);
    
    if (node) {
      result.push(node);
    }

    const neighbors = adjacencyList.get(nodeId) || [];
    neighbors.forEach((neighborId) => {
      inDegree.set(neighborId, (inDegree.get(neighborId) || 0) - 1);
      if ((inDegree.get(neighborId) || 0) === 0) {
        queue.push(neighborId);
      }
    });
  }

  return result;
}

/**
 * Get simulated execution delay for a node type
 */
function getExecutionDelay(nodeType: NodeType): number {
  const delays: Record<NodeType, number> = {
    start: 100,
    task: 500,
    approval: 800,
    automated: 600,
    end: 200,
  };
  
  return delays[nodeType] + Math.random() * 200;
}

/**
 * Simulate node execution result
 */
function simulateNodeExecution(
  nodeType: NodeType,
  config: any
): { success: boolean; output?: string; error?: string } {
  // Simulate occasional failures (10% chance)
  const shouldFail = Math.random() < 0.1;

  if (shouldFail) {
    return {
      success: false,
      error: `Execution failed for ${nodeType} node`,
    };
  }

  // Generate success output based on node type
  switch (nodeType) {
    case 'start':
      return {
        success: true,
        output: `Workflow started with trigger: ${config.data.triggerType || 'manual'}`,
      };
    case 'task':
      return {
        success: true,
        output: `Task "${config.data.title}" assigned to ${config.data.assignee || 'unassigned'}`,
      };
    case 'approval':
      return {
        success: true,
        output: `Approval request sent to ${config.data.approver || 'pending approver'}`,
      };
    case 'automated':
      return {
        success: true,
        output: `Automation "${config.data.automationLabel}" executed successfully`,
      };
    case 'end':
      return {
        success: true,
        output: `Workflow completed with status: ${config.data.status || 'success'}`,
      };
    default:
      return {
        success: true,
        output: 'Node executed successfully',
      };
  }
}

/**
 * Utility function to simulate delay
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
