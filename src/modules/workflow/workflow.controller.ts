import { FastifyRequest, FastifyReply } from "fastify";
import { WorkflowService } from "./workflow.service";
import { workflowSchema } from "./workflow.schema";
import { Workflow, WorkflowProps } from "./workflow.models";
import { workerData } from "worker_threads";

class WorkflowController {
  private workflowService: WorkflowService;

  constructor(workflowService: WorkflowService) {
    this.workflowService = workflowService;
  }

  async createWorkflowHandler(request: FastifyRequest, reply: FastifyReply) {
    const body = request.body;
    try {
      const validatedData = workflowSchema.create.parse(body);

      const workflow = await this.workflowService.create(validatedData);

      return reply.status(201).send(workflow);

    } catch (error) {
      console.error(error);
      reply.status(400).send({ errors: error });
    }
  }

  async listAllWorkflows(reply: FastifyReply) {
    const workflows = await this.workflowService.list();
    reply.send(workflows);
  }

  async updateWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    try {
      const existingWorkflow = await this.workflowService.findById(id);
      console.log(existingWorkflow);
      if (!existingWorkflow) {
        return reply.status(404).send({ "message": "Workflow doesn't exist" });
      }
      
      const {
        workflowName,
        apiVersion,
        thirdPartyReference,
        isComplete,
        hasError,
        errorDetails,
        priority: Priority,
        dueDate,
        initiatedBy,
        clientId,
        tenantId,
        requiredProducts,
        tags,
        product,
        auditTrail,
        notification,
        comment,
      } = request.body as WorkflowProps;

      const updatedWorkflow = new Workflow({
        workflowName,
        apiVersion,
        thirdPartyReference,
        isComplete,
        hasError,
        errorDetails,
        createdAt: existingWorkflow.createdAt,
        updatedAt: new Date(), 
        priority: Priority,
        dueDate,
        initiatedBy,
        clientId,
        tenantId,
        requiredProducts,
        tags,
        product,
        auditTrail,
        notification,
        comment,
      });

      await this.workflowService.update(id, updatedWorkflow);

      reply.status(204).send(updatedWorkflow);
    } catch (error) {
      reply.status(400).send({ "message": "something happened" });
    }
  }

  async getWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id: id } = request.params as { id: string };

    try {
      const workflow = await this.workflowService.findById(id);
      
      
      reply.send(workflow);
    } catch (error) {
      reply.status(404).send({ error });
    }
  }

  async deleteWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const workflow = await this.workflowService.deleteById(id);
    reply.send(workflow);
  }
}
export { WorkflowController };
