# HR Workflow Designer

A production-quality prototype of an HR Workflow Designer built with React, TypeScript, React Flow, and Zustand. This application demonstrates clean architecture, scalable design patterns, and strong engineering principles.

## Table of Contents

- [Architecture](#architecture)
- [Design Decisions](#design-decisions)
- [State Management](#state-management)
- [Adding New Node Types](#adding-new-node-types)
- [What Was Completed](#what-was-completed)
- [Future Enhancements](#future-enhancements)
- [Getting Started](#getting-started)

---

## Architecture

### Feature-Based Folder Structure

The project follows a feature-based architecture that organizes code by domain rather than by technical layer. This approach improves code discoverability and makes the codebase easier to scale as features are added.

```
src/
├── modules/
│   ├── workflow/
│   │   ├── components/       # Workflow-specific UI components
│   │   ├── nodes/            # Custom React Flow node components
│   │   ├── hooks/            # Custom React hooks for workflow logic
│   │   ├── store/            # Zustand store for state management
│   │   └── types/            # TypeScript type definitions
│   └── api/                  # Mock API layer
├── shared/
│   └── components/           # Reusable shared components
├── App.tsx                   # Root application component
├── main.tsx                  # Application entry point
└── index.css                 # Global styles
```

### Separation of Concerns

The architecture enforces clear separation of concerns across multiple layers:

1. **Canvas Layer** (`WorkflowCanvas`): React Flow wrapper that handles graph visualization and user interactions
2. **Node Rendering Layer** (`nodes/`): Visual components for each node type
3. **Configuration Layer** (`NodeFormPanel`, `DynamicForm`): Dynamic form generation for node configuration
4. **API Layer** (`api/mockApi`): Abstracted API calls with mock implementation
5. **State Management Layer** (`store/workflowStore`): Single source of truth for workflow state
6. **Business Logic Layer** (`hooks/`): Custom hooks that encapsulate domain logic

### Type System

The application uses TypeScript discriminated unions for type-safe node configurations:

```typescript
type NodeConfig =
  | StartNodeConfig
  | TaskNodeConfig
  | ApprovalNodeConfig
  | AutomatedNodeConfig
  | EndNodeConfig;
```

Each node type has its own specific configuration schema, ensuring compile-time type safety and excellent IDE support.

---

## Design Decisions

### Zustand vs Context API

**Decision:** Used Zustand for state management instead of React Context API.

**Rationale:**

- **Performance:** Zustand prevents unnecessary re-renders by only updating components that subscribe to specific state slices
- **Simplicity:** No Provider wrapping required, reducing component nesting
- **DevTools:** Built-in Redux DevTools integration for debugging
- **Testing:** Easier to test stores in isolation without React context
- **Bundle Size:** Smaller footprint compared to Redux with similar capabilities

### React Flow for Canvas

**Decision:** Used React Flow as the graph visualization library.

**Rationale:**

- **Feature-Rich:** Built-in drag-and-drop, edge creation, zoom/pan, and mini-map
- **Customization:** Extensible node types and edge styles
- **Performance:** Optimized rendering for large graphs
- **Community:** Active maintenance and extensive documentation
- **Type Safety:** First-class TypeScript support

### Dynamic Form System

**Decision:** Implemented a schema-driven dynamic form system instead of creating individual form components for each node type.

**Rationale:**

- **Scalability:** Adding new node types only requires defining a schema, not a new form component
- **Maintainability:** Single source of truth for form field definitions
- **Consistency:** Uniform form behavior across all node types
- **DRY Principle:** Reduces code duplication
- **Extensibility:** Easy to add new field types and validation rules

### Mock API Layer

**Decision:** Implemented a mock API layer instead of connecting to a real backend.

**Rationale:**

- **Prototype Speed:** Enables full functionality without backend dependencies
- **Testing:** Predictable behavior for development and testing
- **Portability:** Easy to swap with real API calls when ready
- **Simulation:** Can simulate network delays and error conditions

### Feature-Based vs Layer-Based Structure

**Decision:** Organized code by feature (workflow module) rather than by technical layer (components, hooks, etc.).

**Rationale:**

- **Cohesion:** Related code lives together, making it easier to understand feature context
- **Scalability:** New features can be added as independent modules
- **Onboarding:** Easier for new developers to find code for specific features
- **Refactoring:** Safer to move or delete entire features

---

## State Management

### Zustand Store Architecture

The workflow state is managed by a single Zustand store (`workflowStore.ts`) that serves as the single source of truth. The store is organized into logical state slices:

```typescript
interface WorkflowState {
  // Graph state
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];

  // Selection state
  selectedNodeId: string | null;

  // Simulation state
  simulation: SimulationPanelState;

  // History (undo/redo)
  history: WorkflowGraph[];
  historyIndex: number;

  // Actions for each state slice
  ...
}
```

### State Flow

1. **User Action** → Component calls a hook function
2. **Hook Logic** → Processes business logic and calls store action
3. **Store Action** → Updates state immutably
4. **React Re-Render** → Components subscribed to changed state re-render

### Optimized Selectors

The store exports optimized selectors to prevent unnecessary re-renders:

```typescript
export const selectNodes = (state: WorkflowState) => state.nodes;
export const selectSelectedNode = (state: WorkflowState) =>
  state.nodes.find((node) => node.id === state.selectedNodeId) || null;
```

Components use these selectors to subscribe only to the state they need.

### History Management

The store implements a basic undo/redo system with a history stack:

- **History Limit:** 50 states to prevent memory issues
- **Automatic Saving:** Significant actions trigger history saves
- **Efficient Storage:** Stores only nodes and edges, not entire application state

---

## Adding New Node Types

The system is designed to make adding new node types straightforward. Here's the step-by-step process:

### Step 1: Define TypeScript Types

Add the new node type to the type system in `src/modules/workflow/types/index.ts`:

```typescript
export type NodeType =
  | "start"
  | "task"
  | "approval"
  | "automated"
  | "end"
  | "conditional"; // New type

export interface ConditionalNodeConfig extends BaseNodeConfig {
  type: "conditional";
  data: {
    condition: string;
    trueBranch: string;
    falseBranch: string;
  };
}
```

### Step 2: Add to Discriminated Union

Update the `NodeConfig` union type:

```typescript
export type NodeConfig =
  | StartNodeConfig
  | TaskNodeConfig
  | ApprovalNodeConfig
  | AutomatedNodeConfig
  | EndNodeConfig
  | ConditionalNodeConfig; // New type
```

### Step 3: Define Default Config

Add default configuration in `src/modules/workflow/types/nodeSchemas.ts`:

```typescript
export const DEFAULT_NODE_CONFIGS = {
  // ... existing configs
  conditional: {
    type: "conditional" as const,
    data: {
      condition: "",
      trueBranch: "",
      falseBranch: "",
    },
  },
};
```

### Step 4: Create Form Schema

Define the form schema in `src/modules/workflow/types/nodeSchemas.ts`:

```typescript
export const NODE_FORM_SCHEMAS: Record<NodeType, FormSchema> = {
  // ... existing schemas
  conditional: {
    nodeType: "conditional",
    fields: [
      {
        name: "label",
        type: "text",
        label: "Node Label",
        required: true,
        defaultValue: "Conditional",
      },
      {
        name: "condition",
        type: "textarea",
        label: "Condition Expression",
        required: true,
        placeholder: "e.g., employee.salary > 50000",
      },
      // ... more fields
    ],
  },
};
```

### Step 5: Create Visual Component

Create a new node component in `src/modules/workflow/nodes/ConditionalNode.tsx`:

```typescript
import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { GitBranch } from 'lucide-react';
import { WorkflowNodeData } from '../types';

const ConditionalNode = ({ data, selected }: NodeProps<WorkflowNodeData>) => {
  return (
    <div className={/* styles */}>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} id="true" />
      <Handle type="source" position={Position.Right} id="false" />
      {/* Node content */}
    </div>
  );
};

export default memo(ConditionalNode);
```

### Step 6: Register Node Type

Export and register the node in `src/modules/workflow/nodes/index.ts`:

```typescript
import ConditionalNode from "./ConditionalNode";

export { default as ConditionalNode } from "./ConditionalNode";

export const nodeTypes = {
  // ... existing types
  conditional: ConditionalNode,
};
```

### Step 7: Add to Sidebar

Add the node to the sidebar palette in `src/modules/workflow/components/Sidebar.tsx`:

```typescript
const NODE_TYPES = [
  // ... existing types
  {
    type: 'conditional',
    label: 'Conditional',
    description: 'Branching logic',
    icon: <GitBranch className="w-4 h-4" />,
    color: 'bg-yellow-500',
  },
];
```

That's it! The new node type is now fully integrated into the system.

---

## What Was Completed

### Core Features

✅ **Drag and Drop Canvas**

- React Flow integration with custom node types
- Smooth drag-and-drop from sidebar to canvas
- Edge creation by dragging from node handles
- Zoom, pan, and mini-map navigation

✅ **Node System**

- Five node types: Start, Task, Approval, Automated, End
- Custom visual components for each node type
- Type-safe configuration using discriminated unions
- Extensible architecture for adding new node types

✅ **Dynamic Configuration**

- Schema-driven form generation
- Real-time configuration updates
- Form validation with error handling
- Support for multiple field types (text, select, date, etc.)

✅ **Workflow Simulation**

- Mock API with realistic async behavior
- Topological sort for execution order
- Step-by-step execution logs
- Status indicators (pending, running, completed, failed)
- Cycle detection in workflow graphs

✅ **State Management**

- Zustand store with devtools integration
- Undo/redo with auto-save history (50-state limit)
- Optimized selectors for performance
- Single source of truth for workflow state

✅ **Export/Import Workflow**

- Export workflow to JSON file
- Import workflow from JSON file (fully functional)
- Complete graph state preservation

✅ **Visual Validation**

- Real-time validation status in header (error count badge)
- Per-node validation badges with warning icons
- Hover tooltips showing specific error messages
- Checks: missing start/end, disconnected nodes, cycles, required fields

✅ **UI/UX**

- Clean, modern interface with Tailwind CSS
- Three-column layout: Sidebar | Canvas | Configuration
- Responsive design with proper overflow handling
- Custom scrollbars and smooth transitions
- Keyboard shortcuts (undo/redo)

### Architecture & Engineering

✅ **Type Safety**

- Comprehensive TypeScript coverage
- Discriminated unions for node types
- Strict type checking enabled
- Proper type exports and imports

✅ **Code Organization**

- Feature-based folder structure
- Clear separation of concerns
- Reusable shared components
- Centralized type definitions

✅ **Custom Hooks**

- `useWorkflow`: Workflow validation and serialization
- `useNodes`: Node creation and management
- `useSimulation`: Simulation execution and logs

✅ **Mock API Layer**

- Abstracted API calls
- Simulated network delays
- Realistic execution simulation
- Easy to replace with real backend

✅ **Developer Experience**

- Hot module replacement via Vite
- ESLint configuration
- Path aliases for clean imports
- Comprehensive code comments

---

## Future Enhancements

With more time, the following enhancements would be valuable:

### High Priority

1. **Real Backend Integration**
   - Replace mock API with REST/GraphQL endpoints
   - Implement authentication and authorization
   - Add workflow persistence to database

2. **Advanced Validation**
   - Real-time validation errors on canvas
   - Visual indicators for invalid connections
   - Pre-execution validation checks

3. **Collaboration Features**
   - Real-time multi-user editing
   - Workflow versioning and branching
   - Comment and annotation system

### Medium Priority

4. **Enhanced Simulation**
   - Variable passing between nodes
   - Conditional branching logic
   - Parallel execution support
   - Debug mode with breakpoints

5. **Workflow Templates**
   - Pre-built workflow templates
   - Template library with categories
   - Custom template creation

6. **Import/Export Improvements**
   - Full JSON import/export
   - Workflow version compatibility
   - Migration tools

### Low Priority

7. **Performance Optimizations**
   - Virtual scrolling for large graphs
   - Lazy loading of node components
   - Web Workers for simulation

8. **Accessibility**
   - Full keyboard navigation
   - Screen reader support
   - High contrast mode

9. **Analytics**
   - Usage analytics
   - Performance monitoring
   - Error tracking

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

---

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **React Flow** - Graph visualization
- **Zustand** - State management
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **Lucide React** - Icons

---

## License

This is a prototype project for demonstration purposes.
