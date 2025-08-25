import fastify, {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { VerificationController } from "./verification.controller";
import { VerificationService } from "./verification.service";
import { verifyAuth } from "../../utils/authMiddleware.util";
import { WorkflowService } from "../workflow/workflow.service";

export async function VerificationRoutes(fastify: FastifyInstance) {
  const verificationService = new VerificationService(new WorkflowService());
  const verificationsController = new VerificationController(
    verificationService
  );

  fastify.post(
    "/verifications",
    async (
      request: FastifyRequest<{
        Body: {
          workflowId: string;
          thirdPartyReference: string;
        };
      }>,
      reply: FastifyReply
    ) => {
      const isAuthenticated = await verifyAuth(request);
      
          if (!isAuthenticated) {
            return reply.status(401).send({ error: "Authentication failed" });
          }
      return verificationsController.createVerificationHandler(request, reply, isAuthenticated);
    }
  );

  fastify.get(
    "/verifications/:verificationId",
    async (
      request: FastifyRequest<{
        Body: {
          workflowId: string;
        };
        Params: {
          verificationId: string;
        };
      }>,
      reply: FastifyReply
    ) => {
      const isAuthenticated = await verifyAuth(request);
      
          if (!isAuthenticated) {
            return reply.status(401).send({ error: "Authentication failed" });
          }
      return verificationsController.getVerificationHandler(request, reply, isAuthenticated);
    }
  );

  fastify.get(
    "/verifications",
    async (request: FastifyRequest, reply: FastifyReply) => {
      // const isAuthenticated = await verifyAuth(request);
      
      //     if (!isAuthenticated) {
      //       return reply.status(401).send({ error: "Authentication failed" });
      //     }
      const isAuthenticated=true;
      return verificationsController.getVerificationsHandler(request, reply, isAuthenticated);
    }
  );
}
