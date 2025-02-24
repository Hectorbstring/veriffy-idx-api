import { FastifyRequest, FastifyReply } from "fastify";
import { WorkflowService } from "./workflow.service";
import { workflowSchema } from "./workflow.schema";
import { ZodError } from "zod";

class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  async createWorkflowHandler(request: FastifyRequest, reply: FastifyReply) {
    const body = request.body;
    if (body === undefined) {
      throw new Error("Input data is required but was not provided.");
    }

    const validatedData = workflowSchema.create.parse(body);

    const workflow = await this.workflowService.create(validatedData);

    return reply.status(201).send(workflow);
  }

  async getWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id: id } = request.params as { id: string };

    // try {
    const workflow = await this.workflowService.findById(id);

    return reply.send(workflow);
    // } catch (error) {
    //   reply.status(404).send({ error });
    // }
  }

  async renameWorkflow(
    request: FastifyRequest<{ Body: { workflowName: string } }>,
    reply: FastifyReply
  ) {
    const { id: workflowId } = request.params as { id: string };

    const body = request.body;

    const validatedData = workflowSchema.rename.parse(body);

    await this.workflowService.renameWorklflow({
      workflowName: validatedData.workflowName,
      id: workflowId,
    });

    return reply.status(204).send();
  }

  async deleteWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    await this.workflowService.deleteById(id);

    return reply.status(204).send();
  }
}
export { WorkflowController };
