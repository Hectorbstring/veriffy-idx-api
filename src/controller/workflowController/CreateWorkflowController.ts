import { FastifyRequest, FastifyReply } from "fastify";
import { CreateWorkflowService } from "../../services/workflowService/CreateWorkflowService";

class CreateWorkflowController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    const {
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
    } = request.body as {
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
      requiredProducts: string[],
    };

    const workflowService = new CreateWorkflowService()

    const workflow = await workflowService.execute({ 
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
    })

    reply.send(workflow)
  }
}

export { CreateWorkflowController }