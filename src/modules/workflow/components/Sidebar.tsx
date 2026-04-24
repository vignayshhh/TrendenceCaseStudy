/**
 * Sidebar Component
 * 
 * Provides a draggable palette of node types that can be dropped onto the canvas.
 * Each node type is represented as a draggable item.
 * 
 * Architecture decision: Uses HTML5 drag-and-drop API for simplicity.
 * In a more advanced implementation, we could use dnd-kit for better accessibility.
 */

import { Play, CheckSquare, ShieldCheck, Zap, Square } from 'lucide-react';
import { NodeType } from '../types';

const NODE_TYPES: Array<{
  type: NodeType;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}> = [
  {
    type: 'start',
    label: 'Start',
    description: 'Workflow entry point',
    icon: <Play className="w-4 h-4" />,
    color: 'bg-green-500',
  },
  {
    type: 'task',
    label: 'Task',
    description: 'Manual work item',
    icon: <CheckSquare className="w-4 h-4" />,
    color: 'bg-blue-500',
  },
  {
    type: 'approval',
    label: 'Approval',
    description: 'Decision point',
    icon: <ShieldCheck className="w-4 h-4" />,
    color: 'bg-purple-500',
  },
  {
    type: 'automated',
    label: 'Automated',
    description: 'System action',
    icon: <Zap className="w-4 h-4" />,
    color: 'bg-orange-500',
  },
  {
    type: 'end',
    label: 'End',
    description: 'Workflow termination',
    icon: <Square className="w-4 h-4" />,
    color: 'bg-red-500',
  },
];

const Sidebar = () => {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Node Palette</h2>
        <p className="text-sm text-gray-500 mt-1">
          Drag nodes to the canvas
        </p>
      </div>

      {/* Node List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {NODE_TYPES.map((node) => (
          <div
            key={node.type}
            draggable
            onDragStart={(e) => onDragStart(e, node.type)}
            className="group p-3 rounded-lg border-2 border-gray-200 bg-white hover:border-gray-400 hover:shadow-md cursor-grab active:cursor-grabbing transition-all"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-md ${node.color} text-white`}>
                {node.icon}
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-800">{node.label}</div>
                <div className="text-xs text-gray-500">{node.description}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-500">
          <div className="font-medium mb-1">Tips:</div>
          <ul className="space-y-1">
            <li>• Drag nodes to canvas</li>
            <li>• Click to select & configure</li>
            <li>• Drag from handle to connect</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
