import { FastifyRequest, FastifyReply } from "fastify";
import { WorkflowService } from "./WorkflowService";

class WorkflowController {
  async create(request: FastifyRequest, reply: FastifyReply) {
    const { workflowName, apiVersion, thirdPartyReference, isComplete, hasError, errorDetails, priority, dueDate, initiatedBy, clientId, tenantId, requiredProducts } = request.body as {
      workflowName: string, apiVersion: string, thirdPartyReference: string, isComplete: boolean, hasError: boolean, errorDetails: string, priority: string, dueDate: Date, initiatedBy: string, clientId: string, tenantId: string, requiredProducts: string[]
    };
    const workflowService = new WorkflowService()
    const workflow = await workflowService.create({
      workflowName, apiVersion, thirdPartyReference, isComplete, hasError, errorDetails, priority, dueDate, initiatedBy, clientId, tenantId, requiredProducts
    })
    reply.send(workflow)
  }

  async list(reply: FastifyReply) {
    const workflowService = new WorkflowService()
    const workflows = await workflowService.list()
    reply.send(workflows)
  }

  async find(request: FastifyRequest, reply: FastifyReply) {
    const { id: id } = request.params as { id: string };
    const workflowservice = new WorkflowService()
    const workflows = await workflowservice.find(id)
    reply.send(workflows)
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string }
    const workflowService = new WorkflowService()
    const workflow = await workflowService.delete(id)
    reply.send(workflow)
  }
  async update(request: FastifyRequest, reply: FastifyReply) {
    const { id: id } = request.params as { id:string }
    const { workflowName, apiVersion, thirdPartyReference, isComplete, hasError, errorDetails, priority, dueDate, initiatedBy, clientId, tenantId, requiredProducts } = request.body as {
      workflowName: string, apiVersion: string, thirdPartyReference: string, isComplete: boolean, hasError: boolean, errorDetails: string, priority: string, dueDate: Date, initiatedBy: string, clientId: string, tenantId: string, requiredProducts: string[]
    };

    const workflowService = new WorkflowService()
    try {

    const updateWorkflow = await workflowService.update({
      id, workflowName, apiVersion, thirdPartyReference, isComplete, hasError, errorDetails, priority, dueDate, initiatedBy, clientId, tenantId, requiredProducts
    })
    reply.send(updateWorkflow)
  }catch(error) {
    reply.status(400).send({ error });
  }
  }

}
export { WorkflowController }