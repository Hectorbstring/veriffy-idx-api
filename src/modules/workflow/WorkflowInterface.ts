import { AuditTrail, Comment, Notification, Product } from "@prisma/client";

interface WorkflowProps {
  workflowName: string;
  apiVersion: string;
  thirdPartyReference: string;
  isComplete: boolean;
  hasError: boolean;
  errorDetails: string;
  createdAt: Date;
  updatedAt: Date;
  priority: string;
  dueDate: Date;
  initiatedBy: string;
  clientId: string;
  tenantId: string;
  requiredProducts: string[];
}

class Workflow {

  workflowName: string;
  apiVersion: string;
  thirdPartyReference: string;
  isComplete: boolean;
  hasError: boolean;
  errorDetails: string;
  createdAt: Date;
  updatedAt: Date;
  priority: string;
  dueDate: Date;
  initiatedBy: string;
  clientId: string;
  tenantId: string;
  requiredProducts: string[];
  product: Product;
  auditTrail: AuditTrail[];
  notification: Notification[];
  comment: Comment[];
  
  constructor(workflowName: string,
  apiVersion: string,
    thirdPartyReference: string,
    isComplete: boolean,
    hasError: boolean,
    errorDetails: string,
    createdAt: Date,
    updatedAt: Date,
    priority: string,
    dueDate: Date,
    initiatedBy: string,
    clientId: string,
    tenantId: string,
    requiredProducts: string[],
    product: Product,
    auditTrail: AuditTrail[],
    notification: Notification[],
    comment: Comment[],
  ) {
    this.workflowName = workflowName;
    this.apiVersion = apiVersion;
    this.thirdPartyReference = thirdPartyReference;
    this.isComplete = isComplete;
    this.hasError = hasError;
    this.errorDetails = errorDetails;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.priority = priority;
    this.dueDate = dueDate;
    this.initiatedBy = initiatedBy;
    this.clientId = clientId;
    this.tenantId = tenantId;
    this.requiredProducts = requiredProducts;
    this.product = product;
    this.auditTrail = auditTrail;
    this.notification = notification;
    this.comment = comment;
  }
}

export { WorkflowProps, Workflow };
