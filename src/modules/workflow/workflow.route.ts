import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { WorkflowController } from "./workflow.controller";
import { WorkflowService } from "./workflow.service";
import { CreateWorkflowInput } from "./workflow.schema";
import { verifyAuth } from "../../utils/authMiddleware.util"; // ajuste caminho conforme projeto
import dotenv from 'dotenv';
dotenv.config();

export async function WorkflowRoutes(fastify: FastifyInstance) {
  const workflowService = new WorkflowService();
  const workflowController = new WorkflowController(workflowService);

  fastify.post(
    "/workflows",
    async (
      request: FastifyRequest<{ Body: CreateWorkflowInput }>,
      reply: FastifyReply
    ) => {
    const isAuthenticated = await verifyAuth(request);
      // const isAuthenticated={};
    if (!isAuthenticated.success) {
      return reply.status(401).send({ error: "Authentication failed" });
    }
      return workflowController.createWorkflowHandler(request, reply, isAuthenticated);
      
    }
  );

  fastify.get(
    "/workflows",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const isAuthenticated = await verifyAuth(request);
  
      if (!isAuthenticated.success) {
        return reply.status(401).send({ error: "Authentication failed" });
      }
      // list all workflows for tenant
      const workflows = await new WorkflowService().findAll({ tenantId: (isAuthenticated as any).tenantId });
      return reply.send(workflows);
    }
  );


fastify.get(
  "/workflows/:id",
  async (request: FastifyRequest, reply: FastifyReply) => {
    const isAuthenticated = await verifyAuth(request);

    if (!isAuthenticated.success) {
      return reply.status(401).send({ error: "Authentication failed" });
    }

    return workflowController.getWorkflow(request, reply, isAuthenticated);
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
         const isAuthenticated = await verifyAuth(request);
      // const isAuthenticated={};
    if (!isAuthenticated.success) {
      return reply.status(401).send({ error: "Authentication failed" });
    }
      return workflowController.updateWorkflow(request, reply, isAuthenticated);
    }
  );

  fastify.delete(
    "/workflows/:id",
    async (request: FastifyRequest, reply: FastifyReply) => {
        const isAuthenticated = await verifyAuth(request);

    if (!isAuthenticated.success) {
      return reply.status(401).send({ error: "Authentication failed" });
    }
      return workflowController.deleteWorkflow(request, reply, isAuthenticated);
    }
  );
}
