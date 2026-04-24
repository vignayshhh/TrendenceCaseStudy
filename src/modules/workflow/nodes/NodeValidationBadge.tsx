/**
 * Shared validation badge for node components
 * Shows a warning icon when a node has validation errors
 */

import { AlertTriangle } from 'lucide-react';
import { useNodeValidation } from '../hooks/useNodeValidation';

export const NodeValidationBadge = ({ nodeId }: { nodeId: string }) => {
  const { hasError, message } = useNodeValidation(nodeId);

  if (!hasError) return null;

  return (
    <div
      className="absolute -top-2 -right-2 bg-yellow-400 text-white rounded-full p-1 shadow-md"
      title={message}
    >
      <AlertTriangle className="w-3 h-3" />
    </div>
  );
};
