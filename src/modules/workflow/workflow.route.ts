import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { WorkflowController } from "./workflow.controller";
import { WorkflowService } from "./workflow.service";
import { CreateWorkflowInput } from "./workflow.schema";

export async function WorkflowRoutes(fastify: FastifyInstance) {
  const workflowService = new WorkflowService();
  const workflowController = new WorkflowController(workflowService);

  fastify.post(
    "/workflows",
    async (
      request: FastifyRequest<{ Body: CreateWorkflowInput }>,
      reply: FastifyReply
    ) => {
      return workflowController.createWorkflowHandler(request, reply);
    }
  );
  // fastify.get("/workflows", async (request: FastifyRequest, reply: FastifyReply) => {
  //     return workflowController.listAllWorkflows(reply)
  // })
  fastify.get(
    "/workflows/:id",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return workflowController.getWorkflow(request, reply);
    }
  );

  fastify.put(
    "/workflows/:id",
    async (
      request: FastifyRequest<{
        Body: {
          workflowName: string;
        };
      }>,
      reply: FastifyReply
    ) => {
      return workflowController.renameWorkflow(request, reply);
    }
  );

  fastify.delete(
    "/workflows/:id",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return workflowController.deleteWorkflow(request, reply);
    }
  );
}
