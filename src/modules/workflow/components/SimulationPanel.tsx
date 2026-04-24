/**
 * SimulationPanel Component
 * 
 * Displays execution logs from workflow simulation.
 * Shows a timeline of node execution with status indicators.
 * 
 * Architecture decision: Uses a simple list view with status indicators.
 * In a more advanced implementation, this could be a Gantt chart or timeline view.
 */

import { X, Play, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import { ExecutionLog } from '../types';

const SimulationPanel = () => {
  const { simulation, runSimulation, stopSimulation, clearLogs, toggleSimulationPanel, error } = useSimulation();

  const getStatusIcon = (status: ExecutionLog['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-gray-400" />;
      case 'running':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusColor = (status: ExecutionLog['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100';
      case 'running':
        return 'bg-blue-50';
      case 'completed':
        return 'bg-green-50';
      case 'failed':
        return 'bg-red-50';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">Simulation Logs</h2>
        <button
          onClick={toggleSimulationPanel}
          className="p-1 hover:bg-gray-100 rounded-md transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Controls */}
      <div className="p-4 border-b border-gray-200 space-y-2">
        <div className="flex gap-2">
          <button
            onClick={runSimulation}
            disabled={simulation.isRunning}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Play className="w-4 h-4" />
            {simulation.isRunning ? 'Running...' : 'Run Simulation'}
          </button>
          <button
            onClick={clearLogs}
            disabled={simulation.isRunning}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:bg-gray-50 disabled:cursor-not-allowed transition-colors"
          >
            Clear
          </button>
        </div>
        {error && (
          <div className="p-2 bg-red-50 text-red-600 text-sm rounded-md">
            {error}
          </div>
        )}
      </div>

      {/* Logs */}
      <div className="flex-1 overflow-y-auto p-4">
        {simulation.logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <Clock className="w-12 h-12 mb-2 text-gray-300" />
            <p className="text-sm">No simulation logs yet</p>
            <p className="text-xs mt-1">Run a simulation to see execution logs</p>
          </div>
        ) : (
          <div className="space-y-2">
            {simulation.logs.map((log) => (
              <div
                key={log.id}
                className={`p-3 rounded-lg border ${getStatusColor(log.status)} border-gray-200`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getStatusIcon(log.status)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-gray-800">
                        {log.nodeLabel}
                      </span>
                      <span className="text-xs text-gray-500 capitalize">
                        {log.nodeType}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mb-1">
                      {formatTimestamp(log.timestamp)}
                      {log.duration && ` • ${log.duration}ms`}
                    </div>
                    {log.output && (
                      <div className="text-xs text-gray-600 bg-white p-2 rounded border border-gray-200">
                        {log.output}
                      </div>
                    )}
                    {log.error && (
                      <div className="text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
                        {log.error}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-500">
          <div className="flex justify-between mb-1">
            <span>Total Steps:</span>
            <span className="font-medium">{simulation.logs.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Status:</span>
            <span className={`font-medium ${
              simulation.isRunning ? 'text-blue-600' : 
              simulation.logs.some(l => l.status === 'failed') ? 'text-red-600' : 'text-green-600'
            }`}>
              {simulation.isRunning ? 'Running' : 
               simulation.logs.some(l => l.status === 'failed') ? 'Failed' : 'Completed'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulationPanel;
