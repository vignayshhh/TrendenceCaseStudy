/**
 * Main App Component
 *
 * Root component that integrates all workflow modules.
 * Layout: Sidebar (left) | Canvas (center) | Configuration Panel (right)
 *
 * Architecture decision: Using a simple three-column layout.
 * The canvas is wrapped with ReactFlowProvider for context.
 */

import { ReactFlowProvider } from "reactflow";
import {
  WorkflowCanvas,
  Sidebar,
  NodeFormPanel,
  SimulationPanel,
} from "./modules/workflow/components";
import { useSimulation } from "./modules/workflow/hooks/useSimulation";
import {
  Play,
  RotateCcw,
  Undo2,
  Redo2,
  Download,
  Upload,
  AlertTriangle,
} from "lucide-react";
import { useWorkflow } from "./modules/workflow/hooks/useWorkflow";
import { useWorkflowStore } from "./modules/workflow/store/workflowStore";

function App() {
  const { simulation, toggleSimulationPanel } = useSimulation();
  const {
    resetGraph,
    serializeWorkflow,
    deserializeWorkflow,
    validateWorkflow,
    canUndo,
    undo,
    canRedo,
    redo,
  } = useWorkflow();
  const setNodes = useWorkflowStore((state) => state.setNodes);
  const setEdges = useWorkflowStore((state) => state.setEdges);

  const validation = validateWorkflow();

  const handleExport = () => {
    const json = serializeWorkflow();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workflow.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const json = event.target?.result as string;
          const graph = deserializeWorkflow(json);
          setNodes(graph.nodes);
          setEdges(graph.edges);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <ReactFlowProvider>
      <div className="h-screen flex flex-col bg-gray-100">
        {/* Header */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Play className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-800">
                HR Workflow Designer
              </h1>
              <p className="text-xs text-gray-500">
                Build and simulate HR workflows
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Validation Status Indicator */}
            {validation.errors.length > 0 && (
              <div
                className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 text-yellow-700 rounded-md text-sm"
                title={validation.errors.map((e) => e.message).join("\n")}
              >
                <AlertTriangle className="w-4 h-4" />
                <span>
                  {validation.errors.length} issue
                  {validation.errors.length > 1 ? "s" : ""}
                </span>
              </div>
            )}
            <button
              onClick={undo}
              disabled={!canUndo}
              className="p-2 hover:bg-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Undo"
            >
              <RotateCcw className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              className="p-2 hover:bg-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Redo"
            >
              <RotateCcw className="w-4 h-4 text-gray-600 rotate-180" />
            </button>
            <div className="w-px h-6 bg-gray-300 mx-1" />
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-100 rounded-md transition-colors"
              title="Export workflow"
            >
              <Download className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-700">Export</span>
            </button>
            <button
              onClick={handleImport}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-100 rounded-md transition-colors"
              title="Import workflow"
            >
              <Upload className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-700">Import</span>
            </button>
            <div className="w-px h-6 bg-gray-300 mx-1" />
            <button
              onClick={toggleSimulationPanel}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors ${
                simulation.isVisible
                  ? "bg-blue-100 text-blue-700"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
              title="Toggle simulation panel"
            >
              <Play className="w-4 h-4" />
              <span className="text-sm">Simulate</span>
            </button>
            <button
              onClick={resetGraph}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-md transition-colors"
              title="Reset workflow"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="text-sm">Reset</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <Sidebar />

          {/* Canvas */}
          <div className="flex-1 relative">
            <WorkflowCanvas />
          </div>

          {/* Configuration Panel */}
          <NodeFormPanel />

          {/* Simulation Panel (conditional) */}
          {simulation.isVisible && <SimulationPanel />}
        </div>
      </div>
    </ReactFlowProvider>
  );
}

export default App;
