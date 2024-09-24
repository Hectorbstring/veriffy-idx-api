import { FastifyRequest, FastifyReply } from "fastify";
import { WorkflowService } from "./workflow.service";
import { workflowSchema } from "./workflow.schema";

class WorkflowController {
  private workflowService: WorkflowService

  constructor(workflowService: WorkflowService) {
    this.workflowService = workflowService;
  }

  async createWorkflowHandler(request: FastifyRequest, reply: FastifyReply) {
    const body = request.body;
    try {
      const validatedData = workflowSchema.create.parse(body) 

      const workflow = await this.workflowService.create(validatedData)

      return reply.status(201).send(workflow);

    } catch (error) {
      console.error(error);
      reply.status(400).send({ errors: error});
    }
  }

  async listAllWorkflows(reply: FastifyReply) {
    const workflows = await this.workflowService.list()
    reply.send(workflows)
  }

  async getWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id: id } = request.params as { id: string };

    try {
      const workflows = await this.workflowService.findById(id)
      reply.send(workflows)
    } catch (error) {
      reply.status(404).send({error});
    }
  }

  async deleteWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string }
    const workflow = await this.workflowService.deleteById(id)
    reply.send(workflow)
  }

}
export { WorkflowController }