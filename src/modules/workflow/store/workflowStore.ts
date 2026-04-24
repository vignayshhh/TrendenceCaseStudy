/**
 * Zustand store for workflow state management
 *
 * This store is the single source of truth for the workflow graph.
 * It manages nodes, edges, selection state, and simulation state.
 *
 * Architecture decision: Using Zustand over Context API for:
 * - Better performance (no re-renders from context changes)
 * - Simpler API (no Provider wrapping needed)
 * - Built-in devtools support
 * - Easier testing
 */

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import {
  WorkflowNode,
  WorkflowEdge,
  WorkflowGraph,
  NodeConfig,
  ExecutionLog,
  SelectedNodeState,
  SimulationPanelState,
} from "../types";

interface WorkflowState {
  // Graph state
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];

  // Selection state
  selectedNodeId: string | null;

  // Simulation state
  simulation: SimulationPanelState;

  // Actions - Node management
  addNode: (node: WorkflowNode) => void;
  updateNode: (nodeId: string, updates: Partial<WorkflowNode>) => void;
  deleteNode: (nodeId: string) => void;
  updateNodeConfig: (nodeId: string, config: NodeConfig) => void;

  // Actions - Edge management
  addEdge: (edge: WorkflowEdge) => void;
  deleteEdge: (edgeId: string) => void;

  // Actions - Selection
  selectNode: (nodeId: string | null) => void;

  // Actions - Graph operations
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  resetGraph: () => void;

  // Actions - Simulation
  setSimulationRunning: (isRunning: boolean) => void;
  addExecutionLog: (log: ExecutionLog) => void;
  clearSimulationLogs: () => void;
  setSimulationVisible: (isVisible: boolean) => void;

  // Actions - Undo/Redo (basic implementation)
  history: WorkflowGraph[];
  historyIndex: number;
  undo: () => void;
  redo: () => void;
  saveToHistory: () => void;
}

const initialState = {
  nodes: [],
  edges: [],
  selectedNodeId: null,
  simulation: {
    isRunning: false,
    logs: [],
    isVisible: false,
  },
  history: [],
  historyIndex: -1,
};

export const useWorkflowStore = create<WorkflowState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Helper: save current state to history
      _pushHistory: (state: WorkflowState) => {
        const newGraph = { nodes: state.nodes, edges: state.edges };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(newGraph);
        if (newHistory.length > 50) newHistory.shift();
        return {
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      },

      // Node management
      addNode: (node) =>
        set(
          (state) => {
            const historyUpdate = (get() as any)._pushHistory(state);
            return {
              nodes: [...state.nodes, node],
              ...historyUpdate,
            };
          },
          false,
          "addNode",
        ),

      updateNode: (nodeId, updates) =>
        set(
          (state) => ({
            nodes: state.nodes.map((node) =>
              node.id === nodeId ? { ...node, ...updates } : node,
            ),
          }),
          false,
          "updateNode",
        ),

      deleteNode: (nodeId) =>
        set(
          (state) => ({
            nodes: state.nodes.filter((node) => node.id !== nodeId),
            edges: state.edges.filter(
              (edge) => edge.source !== nodeId && edge.target !== nodeId,
            ),
            selectedNodeId:
              state.selectedNodeId === nodeId ? null : state.selectedNodeId,
          }),
          false,
          "deleteNode",
        ),

      updateNodeConfig: (nodeId, config) =>
        set(
          (state) => ({
            nodes: state.nodes.map((node) =>
              node.id === nodeId
                ? { ...node, data: { ...node.data, config } }
                : node,
            ),
          }),
          false,
          "updateNodeConfig",
        ),

      // Edge management
      addEdge: (edge) =>
        set(
          (state) => ({
            edges: [...state.edges, edge],
          }),
          false,
          "addEdge",
        ),

      deleteEdge: (edgeId) =>
        set(
          (state) => ({
            edges: state.edges.filter((edge) => edge.id !== edgeId),
          }),
          false,
          "deleteEdge",
        ),

      // Selection
      selectNode: (nodeId) =>
        set(
          (state) => ({
            selectedNodeId: nodeId,
            nodes: state.nodes.map((node) => ({
              ...node,
              data: {
                ...node.data,
                isSelected: node.id === nodeId,
              },
            })),
          }),
          false,
          "selectNode",
        ),

      // Graph operations
      setNodes: (nodes) => set({ nodes }, false, "setNodes"),

      setEdges: (edges) => set({ edges }, false, "setEdges"),

      resetGraph: () =>
        set(
          () => ({
            nodes: [],
            edges: [],
            selectedNodeId: null,
            simulation: {
              isRunning: false,
              logs: [],
              isVisible: false,
            },
            history: [],
            historyIndex: -1,
          }),
          false,
          "resetGraph",
        ),

      // Simulation
      setSimulationRunning: (isRunning) =>
        set(
          (state) => ({
            simulation: { ...state.simulation, isRunning },
          }),
          false,
          "setSimulationRunning",
        ),

      addExecutionLog: (log) =>
        set(
          (state) => ({
            simulation: {
              ...state.simulation,
              logs: [...state.simulation.logs, log],
            },
          }),
          false,
          "addExecutionLog",
        ),

      clearSimulationLogs: () =>
        set(
          (state) => ({
            simulation: { ...state.simulation, logs: [] },
          }),
          false,
          "clearSimulationLogs",
        ),

      setSimulationVisible: (isVisible) =>
        set(
          (state) => ({
            simulation: { ...state.simulation, isVisible },
          }),
          false,
          "setSimulationVisible",
        ),

      // History management
      saveToHistory: () =>
        set(
          (state) => {
            const newGraph = { nodes: state.nodes, edges: state.edges };
            const newHistory = state.history.slice(0, state.historyIndex + 1);
            newHistory.push(newGraph);

            // Limit history to 50 states to prevent memory issues
            if (newHistory.length > 50) {
              newHistory.shift();
            }

            return {
              history: newHistory,
              historyIndex: newHistory.length - 1,
            };
          },
          false,
          "saveToHistory",
        ),

      undo: () =>
        set(
          (state) => {
            if (state.historyIndex <= 0) return state;

            const newIndex = state.historyIndex - 1;
            const graph = state.history[newIndex];

            return {
              nodes: graph.nodes,
              edges: graph.edges,
              historyIndex: newIndex,
            };
          },
          false,
          "undo",
        ),

      redo: () =>
        set(
          (state) => {
            if (state.historyIndex >= state.history.length - 1) return state;

            const newIndex = state.historyIndex + 1;
            const graph = state.history[newIndex];

            return {
              nodes: graph.nodes,
              edges: graph.edges,
              historyIndex: newIndex,
            };
          },
          false,
          "redo",
        ),
    }),
    { name: "WorkflowStore" },
  ),
);

// Selectors for optimized re-renders
export const selectNodes = (state: WorkflowState) => state.nodes;
export const selectEdges = (state: WorkflowState) => state.edges;
export const selectSelectedNodeId = (state: WorkflowState) =>
  state.selectedNodeId;
export const selectSelectedNode = (state: WorkflowState) =>
  state.nodes.find((node) => node.id === state.selectedNodeId) || null;
export const selectSimulation = (state: WorkflowState) => state.simulation;
