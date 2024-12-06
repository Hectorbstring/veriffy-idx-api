import { LivenessRequestBody } from "../../integration/facetec/liveness/livenessCheck.models";
import { IdentityVerificationController } from "./identityVerification.controller";
import { FastifyRequest, FastifyInstance,FastifyReply } from "fastify";
import { IdentityVerificationService } from "./identityVerification.service";
import { LivenessCheckController } from "../../integration/facetec/liveness/livenessCheck.controller";
import { EnrollmentController } from "../../integration/facetec/enrollment/enrollment.controller";
import { PhotoIDMatchController } from "../../integration/facetec/PhotoIDMatch/photoIDMatch.controller";
import { EnrollmentRequestBody } from "../../integration/facetec/enrollment/enrollment.models";
import { PhotoIDMatchRequestBody } from "../../integration/facetec/PhotoIDMatch/photoIDMatch.models";
import { WorkflowService } from "../../workflow/workflow.service";

export async function IdentityVerificationRoutes(fastify: FastifyInstance) {

    const identityVerificationController = new IdentityVerificationController(
        new IdentityVerificationService,
        new LivenessCheckController,
        new EnrollmentController,
        new PhotoIDMatchController,
        new WorkflowService
    );

    fastify.get(
      "/workflows/:workflowId/facetec_status",
      async (request: FastifyRequest, reply: FastifyReply) => {
        return new LivenessCheckController().checkStatus(request, reply);
      }
    );

  fastify.post(
    "/workflows/:workflowId/verifications/products/identity_verification/liveness_check",
    async (
      request: FastifyRequest<{ Body: LivenessRequestBody }>,
      reply: FastifyReply
    ) => {
      return identityVerificationController.checkLiveness(request, reply);
      // return new LivenessCheckController().checkLiveness(request,reply)
    }
  );

  fastify.post(
    "/workflows/:workflowId/verifications/products/identity_verification/enrollment",
    async (
      request: FastifyRequest<{ Body: EnrollmentRequestBody }>,
      reply: FastifyReply
    ) => {
        
      return identityVerificationController.enrollUser(request, reply);
    }
  );

  fastify.get(
    "/workflows/:workflowId/verifications/products/identity_verification/enrollment/:externalDatabaseRefID",
    async (
      request: FastifyRequest<{
        Params: { externalDatabaseRefID: string,
          workflowId: string
        };
        Querystring: { storeAsFaceVector?: boolean };
      }>,
      reply: FastifyReply
    ) => {
      return identityVerificationController.getEnrolledUser(request, reply);
    }
  );

  fastify.post(
    "/workflows/:workflowId/verifications/products/identity_verification/photo_id_match",
    async (
      request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
      reply: FastifyReply
    ) => {
      return identityVerificationController.matchIDWithThePhoto(request, reply);
    }
  );
}
