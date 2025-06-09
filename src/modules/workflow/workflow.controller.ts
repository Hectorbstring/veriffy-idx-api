import { FastifyRequest, FastifyReply } from "fastify";
import { WorkflowService } from "./workflow.service";
import { workflowSchema } from "./workflow.schema";

class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  async createWorkflowHandler(request: FastifyRequest, reply: FastifyReply) {
    const body = request.body;
    body.clientId = request.user.clientId;
    body.tenantId = request.user.tenantId;

    console.log("Creating workflow with body:", body);
    if (body === undefined) {
      throw new Error("Input data is required but was not provided.");
    }

    const validatedData = workflowSchema.create.parse(body);

    const workflow = await this.workflowService.create(validatedData);

    return reply.status(201).send(workflow);
  }

  async getWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id: id } = request.params as { id: string };
    const tenantId = request.headers["tenant"] as string;
    ;

    const workflow = await this.workflowService.findById({
      workflowId: id,
      tenantId,
    });

    return reply.send(workflow);
  }

  async renameWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id: workflowId } = request.params as { id: string };

    const body = request.body;

    const validatedData = workflowSchema.rename.parse(body);

    await this.workflowService.renameWorklflow({
      workflowName: validatedData.workflowName,
      id: workflowId,
      tenantId: request.user.tenantId,
    });

    return reply.status(204).send();
  }

  async deleteWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const tenantId = request.user.tenantId;

    await this.workflowService.deleteById({ id, tenantId });

    return reply.status(204).send();
  }
}
export { WorkflowController };
