import prismaClient from "../../prisma";

interface CreateWorkflowProps {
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

class CreateWorkflowService {
  async execute({workflowName,apiVersion,thirdPartyReference,isComplete,hasError,errorDetails,createdAt,updatedAt,priority,dueDate,initiatedBy,clientId,tenantId,requiredProducts}:CreateWorkflowProps) {
    const newWorkflow = await prismaClient.workflow.create({
      data: {
        workflowName,
        apiVersion,
        thirdPartyReference,
        isComplete,
        hasError,
        errorDetails,
        createdAt,
        updatedAt,
        priority,
        dueDate,
        initiatedBy,
        clientId,
        tenantId,
        requiredProducts,
      },
    });

    const newProduct = await prismaClient.product.create({
      data:{
        workflowId: newWorkflow.id
      }
    })
    
    return {...newWorkflow, product: newProduct}
  }
}

export { CreateWorkflowService }