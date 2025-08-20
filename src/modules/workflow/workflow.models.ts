import {
  AuditTrail,
  Comment,
  Notification,
  // Product
} from "@prisma/client";
import { Priority } from "../metrics";

interface WorkflowProps {
  comment: {
    id: string;
    user: string;
    comment: string;
    timestamp: Date;
    workflowId: string;
  }[];
  notification: {
    id: string;
    type: string;
    sentAt: Date;
    message: string;
    workflowId: string | null;
  }[];
  auditTrail: {
    id: string;
    action: string;
    by: string;
    timestamp: Date;
    from: string | null;
    to: string | null;
    workflowId: string | null;
  }[];
  product: { id: string; workflowId: string };
  workflowName: string;
  apiVersion: string;
  thirdPartyReference: string;
  isComplete: boolean;
  hasError: boolean;
  errorDetails: string;
  createdAt: Date;
  updatedAt: Date;
  priority: Priority;
  dueDate: Date;
  initiatedBy: string;
  clientId: string;
  tenantId: string;
  requiredProducts: string[];
  tags: string[];
}

interface UpdateWorkflowNameProps {
  id: string;
  workflowName: string;
  tenantId: string;
}

interface UpdateWorkflowProps {
  id: string;
  tenantId: string;
  workflowName?: string;
  clientId?: string;
  requiredProducts?: string[];
  tags?: string[];
  webhookUrl?: string;
}

export { WorkflowProps, UpdateWorkflowNameProps, UpdateWorkflowProps };
