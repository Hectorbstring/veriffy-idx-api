import { LivenessRequestBody } from "../../integration/facetec/liveness/livenessCheck.models";
import { IdentityVerificationController } from "./identityVerification.controller";
import { FastifyRequest, FastifyInstance, FastifyReply } from "fastify";
import { IdentityVerificationService } from "./identityVerification.service";
import { LivenessCheckController } from "../../integration/facetec/liveness/livenessCheck.controller";
import { EnrollmentController } from "../../integration/facetec/enrollment/enrollment.controller";
import { PhotoIDMatchController } from "../../integration/facetec/PhotoIDMatch/photoIDMatch.controller";
import { EnrollmentRequestBody } from "../../integration/facetec/enrollment/enrollment.models";
import {
  IDScanRequestBody,
  MatchFaceScanRequestBody,
  PhotoIDMatchRequestBody,
} from "../../integration/facetec/PhotoIDMatch/photoIDMatch.models";
import { WorkflowService } from "../../workflow/workflow.service";
import { VerificationService } from "../../verification/verification.service";
import { verifyAuth } from "../../../utils/authMiddleware.util";
import { ProcessRequestController } from "../../integration/facetec/process-request/processRequestController";

export async function IdentityVerificationRoutes(fastify: FastifyInstance) {
  const identityVerificationController = new IdentityVerificationController(
    new IdentityVerificationService(new WorkflowService()),
    new LivenessCheckController(),
    new EnrollmentController(),
    new PhotoIDMatchController(),
    new WorkflowService(),
    new VerificationService(new WorkflowService()),
    new ProcessRequestController() // Add this line as the seventh argument
  );

  fastify.get(
    "/workflows/:workflowId/facetec-status",
    async (request: FastifyRequest, reply: FastifyReply) => {
       const authResult = await verifyAuth(request);
    
    if (!authResult) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult || { error: "Authentication failed" });
    }
      return new LivenessCheckController().checkStatus(request, reply);
    }
  );
  // Single processor to handle operations

  fastify.post("/identity-verification/process-request",
    
    async(request: FastifyRequest<{ Body: { operation: string; requestBlob: string; externalDatabaseRefID?: string } }>,
      reply: FastifyReply) =>{
        
          const authResult = await verifyAuth(request);
    
    if (!authResult) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult || { error: "Authentication failed" });
    }
        return identityVerificationController.processRequest(request, reply);
      }
  );
  fastify.post(
    "/verifications/:verificationId/products/identity-verification/liveness-check",
    async (
      request: FastifyRequest<{ Body: LivenessRequestBody }>,
      reply: FastifyReply
    ) => {
    //    const authResult = await verifyAuth(request);
    
    // if (!authResult) {
    //   // Send the specific error message from verifyAuth
    //   return reply.status(401).send(authResult || { error: "Authentication failed" });
    // }
      console.log("reading something");
      return identityVerificationController.checkLiveness(request, reply);
    }
  );
  fastify.post(
    "/verifications/:verificationId/products/identity-verification/enrollment",
    async (
      request: FastifyRequest<{ Body: EnrollmentRequestBody }>,
      reply: FastifyReply
    ) => {
  //      const authResult = await verifyAuth(request);
    
  //   if (!authResult) {
  //     // Send the specific error message from verifyAuth
  //     return reply.status(401).send(authResult || { error: "Authentication failed" });
  //   }
      return identityVerificationController.enrollUser(request, reply);
    }
  );

  fastify.get(
    // "/verifications/:verificationId/products/identity-verification/enrollment/:externalDatabaseRefID",
    "/verifications/:verificationId/products/identity-verification/enrollment",
    async (
      request: FastifyRequest<{
        Params: { externalDatabaseRefID: string; workflowId: string };
        Querystring: { storeAsFaceVector?: boolean };
      }>,
      reply: FastifyReply
    ) => {
  //      const authResult = await verifyAuth(request);
    
  //   if (!authResult) {
  //     // Send the specific error message from verifyAuth
  //     return reply.status(401).send(authResult || { error: "Authentication failed" });
  //   }
      return identityVerificationController.getEnrolledUser(request, reply);
    }
  );

  fastify.post(
    "/verifications/:verificationId/products/identity-verification/photo-id-match",
    async (
      request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
      reply: FastifyReply
    ) => {
    //    const authResult = await verifyAuth(request);
    
    // if (!authResult) {
    //   // Send the specific error message from verifyAuth
    //   return reply.status(401).send(authResult || { error: "Authentication failed" });
    // }
      return identityVerificationController.matchIDWithThePhoto(request, reply);
    }
  );

  fastify.post(
    "/verifications/:verificationId/products/identity-verification/face-scan",
    async (
      request: FastifyRequest<{ Body: MatchFaceScanRequestBody }>,
      reply: FastifyReply
    ) => {
    //    const authResult = await verifyAuth(request);
    
    // if (!authResult) {
    //   // Send the specific error message from verifyAuth
    //   return reply.status(401).send(authResult || { error: "Authentication failed" });
    // }
      return identityVerificationController.postMatchFaceScans(request, reply);
    }
  );

  fastify.post(
    "/verifications/:verificationId/products/identity-verification/id-scan",
    async (
      request: FastifyRequest<{ Body: IDScanRequestBody }>,
      reply: FastifyReply
    ) => {
    //    const authResult = await verifyAuth(request);
    
    // if (!authResult) {
    //   // Send the specific error message from verifyAuth
    //   return reply.status(401).send(authResult || { error: "Authentication failed" });
    // }
      return identityVerificationController.postIDScanOnly(request, reply);
    }
  );
}
