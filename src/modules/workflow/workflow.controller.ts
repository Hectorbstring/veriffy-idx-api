import { FastifyRequest, FastifyReply } from "fastify";
import { WorkflowService } from "./workflow.service";
import { workflowSchema } from "./workflow.schema";
import { ZodError } from "zod";

class WorkflowController {

  constructor(private readonly workflowService: WorkflowService) {}

  async createWorkflowHandler(request: FastifyRequest, reply: FastifyReply) {
    const body = request.body;
    try {
      if (body === undefined) {
        throw new Error("Input data is required but was not provided.");
      }

      const validatedData = workflowSchema.create.parse(body);

      const workflow = await this.workflowService.create(validatedData);

      return reply.status(201).send(workflow);
    } catch (error) {
      console.error(error);

      if (error instanceof ZodError) {
        const zodErrors = error.errors.map((err) => ({
          path: err.path.join("."),
          message: err.message,
        }));
        return reply.status(400).send({ errors: zodErrors });
      } else if (error instanceof Error) {
        return reply.status(400).send({ errors: [{ message: error.message }] });
      } else {
        return reply
          .status(400)
          .send({ errors: [{ message: "An unknown error occurred." }] });
      }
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

  async renameWorkflow(
    request: FastifyRequest<{ Body: { workflowName: string } }>,
    reply: FastifyReply
  ) {
    try {
      const { id: workflowId } = request.params as { id: string };

      const body = request.body;

      const validatedData = workflowSchema.rename.parse(body);

      await this.workflowService.renameWorklflow({
        workflowName: validatedData.workflowName,
        id: workflowId,
      });

      return reply.status(204).send();
    } catch (error) {
      reply.status(400).send({ message: error });
    }
  }

  async deleteWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const workflow = await this.workflowService.deleteById(id);
    reply.send(workflow);
  }
}
export { WorkflowController };
