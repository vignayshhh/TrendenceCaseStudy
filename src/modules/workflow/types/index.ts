/**
 * Core type definitions for the HR Workflow Designer
 *
 * This file defines the type system for the workflow engine, including:
 * - Node types with discriminated unions for type safety
 * - Edge types for node connections
 * - Configuration schemas for each node type
 * - Workflow graph structure
 */

import { Node, Edge } from "reactflow";

// ============================================================================
// NODE TYPE DISCRIMINATED UNION
// ============================================================================

/**
 * Base node type - all workflow nodes extend this
 */
export type NodeType = "start" | "task" | "approval" | "automated" | "end";

/**
 * Discriminated union for node configurations
 * Each node type has its own specific configuration schema
 */
export interface BaseNodeConfig {
  id: string;
  type: NodeType;
  label: string;
}

export interface StartNodeConfig extends BaseNodeConfig {
  type: "start";
  data: {
    triggerType?: "manual" | "scheduled" | "webhook";
    description?: string;
    metadata?: string; // JSON string for key-value pairs
  };
}

export interface TaskNodeConfig extends BaseNodeConfig {
  type: "task";
  data: {
    title: string;
    description?: string;
    assignee?: string;
    dueDate?: string;
    customFields?: string; // JSON string for key-value pairs
  };
}

export interface ApprovalNodeConfig extends BaseNodeConfig {
  type: "approval";
  data: {
    approverRole?: "Manager" | "HRBP" | "Director" | "VP";
    autoApproveThreshold?: number;
    timeout?: number; // hours
  };
}

export interface AutomatedNodeConfig extends BaseNodeConfig {
  type: "automated";
  data: {
    automationId: string;
    automationLabel: string;
    params: Record<string, string>;
  };
}

export interface EndNodeConfig extends BaseNodeConfig {
  type: "end";
  data: {
    output?: string;
    summaryFlag?: boolean;
  };
}

/**
 * Union type for all node configurations
 * Using discriminated union for type safety
 */
export type NodeConfig =
  | StartNodeConfig
  | TaskNodeConfig
  | ApprovalNodeConfig
  | AutomatedNodeConfig
  | EndNodeConfig;

// ============================================================================
// REACT FLOW NODE & EDGE TYPES
// ============================================================================

/**
 * Custom React Flow node data
 */
export interface WorkflowNodeData {
  config: NodeConfig;
  isSelected: boolean;
}

/**
 * Custom React Flow node type
 */
export type WorkflowNode = Node<WorkflowNodeData>;

/**
 * Custom React Flow edge type
 */
export type WorkflowEdge = Edge;

// ============================================================================
// WORKFLOW GRAPH TYPES
// ============================================================================

/**
 * Complete workflow graph structure
 */
export interface WorkflowGraph {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

/**
 * Validation result for workflow graph
 */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  type:
    | "missing_start"
    | "missing_end"
    | "disconnected_nodes"
    | "cycle"
    | "invalid_config";
  nodeId?: string;
  message: string;
}

// ============================================================================
// SIMULATION TYPES
// ============================================================================

/**
 * Execution log entry from simulation
 */
export interface ExecutionLog {
  id: string;
  nodeId: string;
  nodeType: NodeType;
  nodeLabel: string;
  timestamp: string;
  status: "pending" | "running" | "completed" | "failed";
  duration?: number; // milliseconds
  output?: string;
  error?: string;
}

/**
 * Simulation request payload
 */
export interface SimulationRequest {
  graph: WorkflowGraph;
}

/**
 * Simulation response
 */
export interface SimulationResponse {
  success: boolean;
  logs: ExecutionLog[];
  executionTime: number;
  finalStatus: "completed" | "failed" | "terminated";
}

// ============================================================================
// AUTOMATION TYPES (FROM MOCK API)
// ============================================================================

/**
 * Automation definition from API
 */
export interface Automation {
  id: string;
  label: string;
  description?: string;
  params: AutomationParam[];
}

export interface AutomationParam {
  name: string;
  type: "string" | "number" | "boolean" | "date";
  required: boolean;
  defaultValue?: string;
  description?: string;
}

// ============================================================================
// FORM FIELD TYPES (FOR DYNAMIC FORMS)
// ============================================================================

/**
 * Form field definition for dynamic form rendering
 */
export interface FormField {
  name: string;
  type: "text" | "textarea" | "select" | "date" | "number" | "boolean";
  label: string;
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  defaultValue?: any;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

/**
 * Form schema for a node type
 */
export interface FormSchema {
  nodeType: NodeType;
  fields: FormField[];
}

// ============================================================================
// UI STATE TYPES
// ============================================================================

/**
 * Selected node state
 */
export interface SelectedNodeState {
  nodeId: string | null;
  nodeConfig: NodeConfig | null;
}

/**
 * Sidebar state
 */
export interface SidebarState {
  isCollapsed: boolean;
}

/**
 * Simulation panel state
 */
export interface SimulationPanelState {
  isRunning: boolean;
  logs: ExecutionLog[];
  isVisible: boolean;
}
