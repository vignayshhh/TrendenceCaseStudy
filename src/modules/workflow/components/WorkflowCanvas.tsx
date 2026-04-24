/**
 * WorkflowCanvas Component
 *
 * React Flow wrapper component that provides the canvas for building workflows.
 * Handles node selection, edge creation, and drag-and-drop interactions.
 *
 * Architecture decision: This component is a thin wrapper around React Flow
 * with custom configuration. Complex logic is delegated to hooks and store.
 */

import { useCallback, useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Connection,
  Node,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
} from "reactflow";
import "reactflow/dist/style.css";
import { useWorkflowStore } from "../store/workflowStore";
import { useNodes } from "../hooks/useNodes";
import { nodeTypes } from "../nodes";

const WorkflowCanvas = () => {
  const nodes = useWorkflowStore((state) => state.nodes);
  const edges = useWorkflowStore((state) => state.edges);
  const setNodes = useWorkflowStore((state) => state.setNodes);
  const setEdges = useWorkflowStore((state) => state.setEdges);
  const addEdgeToStore = useWorkflowStore((state) => state.addEdge);
  const selectNode = useWorkflowStore((state) => state.selectNode);
  const { addNewNode } = useNodes();

  /**
   * Handle node changes (position, selection, removal)
   * Uses React Flow's built-in applyNodeChanges utility
   */
  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setNodes(applyNodeChanges(changes, nodes) as any);
    },
    [nodes, setNodes],
  );

  /**
   * Handle edge changes (removal, selection)
   */
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges(applyEdgeChanges(changes, edges));
    },
    [edges, setEdges],
  );

  /**
   * Handle edge creation
   */
  const onConnect = useCallback(
    (connection: Connection) => {
      const edge = {
        ...connection,
        id: `edge-${connection.source}-${connection.target}`,
        type: "smoothstep",
        animated: true,
      };
      addEdgeToStore(edge);
    },
    [addEdgeToStore],
  );

  /**
   * Handle node selection
   */
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectNode(node.id);
    },
    [selectNode],
  );

  /**
   * Handle background click (deselect)
   */
  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  /**
   * Handle drag over
   */
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  /**
   * Handle drop from sidebar
   */
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData("application/reactflow");
      if (!type) {
        console.log("No type found in drag data");
        return;
      }

      console.log("Dropping node type:", type);

      // Simple position calculation using client coordinates
      // Offset for sidebar width (approximately 256px based on Sidebar component)
      const position = {
        x: event.clientX - 256,
        y: event.clientY - 56, // Offset for header height
      };

      console.log("Calculated position:", position);

      addNewNode(type as any, position);
    },
    [addNewNode],
  );

  /**
   * Memoized node types
   */
  const customNodeTypes = useMemo(() => nodeTypes, []);

  return (
    <div
      className="w-full h-full bg-gray-50"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={customNodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        defaultEdgeOptions={{
          type: "smoothstep",
          animated: true,
          style: { stroke: "#94a3b8", strokeWidth: 2 },
        }}
      >
        <Background color="#94a3b8" gap={16} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            const type = node.data?.config?.type;
            switch (type) {
              case "start":
                return "#22c55e";
              case "end":
                return "#ef4444";
              case "task":
                return "#3b82f6";
              case "approval":
                return "#a855f7";
              case "automated":
                return "#f97316";
              default:
                return "#94a3b8";
            }
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
      </ReactFlow>
    </div>
  );
};

export default WorkflowCanvas;
