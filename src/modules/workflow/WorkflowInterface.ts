export interface WorkflowProps {
    workflowName: string,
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
    requiredProducts: string[]
  }