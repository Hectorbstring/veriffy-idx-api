import fastify, {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import {
  CreateVerificationRequestBody,
  verificationSchema,
} from "./verification.model";
import { VerificationController } from "./verification.controller";
import { VerificationService } from "./verification.service";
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
      return verificationsController.createVerificationHandler(request, reply);
    }
  );

  fastify.get(
    "/verifications/:verificationId",
    async (
      request: FastifyRequest<{
        Body: {
          workflowId: string;
        };
      }>,
      reply: FastifyReply
    ) => {
      return verificationsController.getVerificationHandler(request, reply);
    }
  );

  fastify.get(
    "/verifications",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return verificationsController.getVerificationsHandler(request, reply);
    }
  );
}
