/**
 * Custom hook for workflow simulation
 *
 * Handles simulation execution, log management, and results display.
 */

import { useCallback, useState } from "react";
import { useWorkflowStore } from "../store/workflowStore";
import { SimulationRequest, SimulationResponse, ExecutionLog } from "../types";
import { simulateWorkflow } from "../../api/mockApi";

export const useSimulation = () => {
  const nodes = useWorkflowStore((state) => state.nodes);
  const edges = useWorkflowStore((state) => state.edges);
  const setSimulationRunning = useWorkflowStore(
    (state) => state.setSimulationRunning,
  );
  const addExecutionLog = useWorkflowStore((state) => state.addExecutionLog);
  const clearSimulationLogs = useWorkflowStore(
    (state) => state.clearSimulationLogs,
  );
  const setSimulationVisible = useWorkflowStore(
    (state) => state.setSimulationVisible,
  );
  const simulation = useWorkflowStore((state) => state.simulation);

  const [error, setError] = useState<string | null>(null);

  /**
   * Run workflow simulation
   */
  const runSimulation = useCallback(async () => {
    try {
      setError(null);
      clearSimulationLogs();
      setSimulationRunning(true);
      setSimulationVisible(true);

      const request: SimulationRequest = {
        graph: { nodes, edges },
      };

      const response: SimulationResponse = await simulateWorkflow(request);

      // Add logs to store
      response.logs.forEach((log) => {
        addExecutionLog(log);
      });

      return response;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Simulation failed";
      setError(errorMessage);
      console.error("Simulation error:", err);
      return null;
    } finally {
      setSimulationRunning(false);
    }
  }, [
    nodes,
    edges,
    setSimulationRunning,
    clearSimulationLogs,
    setSimulationVisible,
    addExecutionLog,
  ]);

  /**
   * Stop simulation
   */
  const stopSimulation = useCallback(() => {
    setSimulationRunning(false);
  }, [setSimulationRunning]);

  /**
   * Clear logs
   */
  const clearLogs = useCallback(() => {
    clearSimulationLogs();
    setError(null);
  }, [clearSimulationLogs]);

  /**
   * Toggle simulation panel visibility
   */
  const toggleSimulationPanel = useCallback(() => {
    setSimulationVisible(!simulation.isVisible);
  }, [simulation.isVisible, setSimulationVisible]);

  return {
    runSimulation,
    stopSimulation,
    clearLogs,
    toggleSimulationPanel,
    simulation,
    error,
  };
};
