/**
 * Node schemas and form field definitions
 *
 * This file defines the form schemas for each node type,
 * which are used to dynamically generate configuration forms.
 */

import { FormSchema, NodeType } from "./index";

/**
 * Form schemas for each node type
 * These schemas drive the dynamic form generation
 */
export const NODE_FORM_SCHEMAS: Record<NodeType, FormSchema> = {
  start: {
    nodeType: "start",
    fields: [
      {
        name: "label",
        type: "text",
        label: "Start Title",
        required: true,
        placeholder: "e.g., Start Workflow",
        defaultValue: "Start",
      },
      {
        name: "triggerType",
        type: "select",
        label: "Trigger Type",
        required: false,
        options: [
          { value: "manual", label: "Manual Trigger" },
          { value: "scheduled", label: "Scheduled" },
          { value: "webhook", label: "Webhook" },
        ],
        defaultValue: "manual",
      },
      {
        name: "description",
        type: "textarea",
        label: "Description",
        required: false,
        placeholder: "Describe when this workflow starts",
      },
      {
        name: "metadata",
        type: "textarea",
        label: "Metadata (Key-Value Pairs)",
        required: false,
        placeholder: 'e.g., {"department": "HR", "priority": "high"}',
      },
    ],
  },

  task: {
    nodeType: "task",
    fields: [
      {
        name: "label",
        type: "text",
        label: "Node Label",
        required: true,
        placeholder: "e.g., Review Resume",
        defaultValue: "Task",
      },
      {
        name: "title",
        type: "text",
        label: "Task Title",
        required: true,
        placeholder: "e.g., Review candidate resume",
      },
      {
        name: "description",
        type: "textarea",
        label: "Description",
        required: false,
        placeholder: "Detailed task instructions",
      },
      {
        name: "assignee",
        type: "text",
        label: "Assignee",
        required: false,
        placeholder: "e.g., john@example.com",
      },
      {
        name: "dueDate",
        type: "date",
        label: "Due Date",
        required: false,
      },
      {
        name: "customFields",
        type: "textarea",
        label: "Custom Fields (Key-Value Pairs)",
        required: false,
        placeholder: 'e.g., {"category": "onboarding", "level": "2"}',
      },
    ],
  },

  approval: {
    nodeType: "approval",
    fields: [
      {
        name: "label",
        type: "text",
        label: "Title",
        required: true,
        placeholder: "e.g., Manager Approval",
        defaultValue: "Approval",
      },
      {
        name: "approverRole",
        type: "select",
        label: "Approver Role",
        required: false,
        options: [
          { value: "Manager", label: "Manager" },
          { value: "HRBP", label: "HRBP" },
          { value: "Director", label: "Director" },
          { value: "VP", label: "VP" },
        ],
        defaultValue: "Manager",
      },
      {
        name: "autoApproveThreshold",
        type: "number",
        label: "Auto-Approve Threshold",
        required: false,
        placeholder: "e.g., 3",
        defaultValue: 1,
        validation: { min: 1, max: 100 },
      },
      {
        name: "timeout",
        type: "number",
        label: "Timeout (hours)",
        required: false,
        defaultValue: 24,
        validation: { min: 1, max: 168 },
      },
    ],
  },

  automated: {
    nodeType: "automated",
    fields: [
      {
        name: "label",
        type: "text",
        label: "Node Label",
        required: true,
        placeholder: "e.g., Send Email",
        defaultValue: "Automation",
      },
      {
        name: "automationId",
        type: "select",
        label: "Automation",
        required: true,
        options: [], // Populated dynamically from API
      },
    ],
  },

  end: {
    nodeType: "end",
    fields: [
      {
        name: "label",
        type: "text",
        label: "Node Label",
        required: true,
        placeholder: "e.g., End Workflow",
        defaultValue: "End",
      },
      {
        name: "output",
        type: "textarea",
        label: "End Message",
        required: false,
        placeholder: "Final output message",
      },
      {
        name: "summaryFlag",
        type: "boolean",
        label: "Summary Flag",
        required: false,
        defaultValue: false,
      },
    ],
  },
};

/**
 * Default configuration for each node type
 * Used when creating new nodes
 */
export const DEFAULT_NODE_CONFIGS = {
  start: {
    type: "start" as const,
    data: {
      triggerType: "manual",
      description: "",
      metadata: "",
    },
  },
  task: {
    type: "task" as const,
    data: {
      title: "",
      description: "",
      assignee: "",
      dueDate: "",
      customFields: "",
    },
  },
  approval: {
    type: "approval" as const,
    data: {
      approverRole: "Manager",
      autoApproveThreshold: 1,
      timeout: 24,
    },
  },
  automated: {
    type: "automated" as const,
    data: {
      automationId: "",
      automationLabel: "",
      params: {},
    },
  },
  end: {
    type: "end" as const,
    data: {
      output: "",
      summaryFlag: false,
    },
  },
};
