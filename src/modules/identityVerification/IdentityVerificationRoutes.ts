import { LivenessRequestBody } from "../facetec/liveness/livenessCheck.models";
import { IdentityVerificationController } from "./IdentityVerificationController";
import { FastifyRequest, FastifyInstance, FastifyReply } from "fastify";
import { IdentityVerificationService } from "./IdentityVerificationService";
import { LivenessCheckController } from "../facetec/liveness/livenessCheck.controller";
import { EnrollmentController } from "../facetec/enrollment/enrollment.controller";
import { PhotoIDMatchController } from "../facetec/PhotoIDMatch/photoIDMatch.controller";
import { EnrollmentRequestBody } from "../facetec/enrollment/enrollment.models";
import { PhotoIDMatchRequestBody } from "../facetec/PhotoIDMatch/photoIDMatch.models";
import { verifyAuth } from "../../utils/authMiddleware.util";

export async function IdentityVerificationRoutes(fastify: FastifyInstance) {

    const identityVerificationController = new IdentityVerificationController(
        new IdentityVerificationService,
        new LivenessCheckController,
        new EnrollmentController,
        new PhotoIDMatchController
    );

    fastify.get(
      "/workflows/:workflowId/facetec_status",
      async (request: FastifyRequest, reply: FastifyReply) => {
         const authResult = await verifyAuth(request);
    
    if (!authResult.authorized) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult.data || { error: "Authentication failed" });
    }
        return new LivenessCheckController().checkStatus(request, reply);
      }
    );

  fastify.post(
    "/workflows/:workflowId/verifications/products/identity_verification/liveness_check",
    async (
      request: FastifyRequest<{ Body: LivenessRequestBody }>,
      reply: FastifyReply
    ) => {
       const authResult = await verifyAuth(request);
    
    if (!authResult.authorized) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult.data || { error: "Authentication failed" });
    }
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
         const authResult = await verifyAuth(request);
    
    if (!authResult.authorized) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult.data || { error: "Authentication failed" });
    }
      return identityVerificationController.enrollUser(request, reply);
    }
  );
  fastify.post(
    "/workflows/:workflowId/verifications/products/identity_verification/photo_id_match",
    async (
      request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
      reply: FastifyReply
    ) => {
       const authResult = await verifyAuth(request);
    
    if (!authResult.authorized) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult.data || { error: "Authentication failed" });
    }
      return identityVerificationController.matchIDWithThePhoto(request, reply);
    }
  );
}
