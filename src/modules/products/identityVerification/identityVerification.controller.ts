import { FastifyRequest, FastifyReply } from "fastify";
import { IdentityVerificationService } from "./identityVerification.service";
import { LivenessCheckController } from "../../integration/facetec/liveness/livenessCheck.controller";
import { LivenessRequestBody } from "../../integration/facetec/liveness/livenessCheck.models";
import { EnrollmentController } from "../../integration/facetec/enrollment/enrollment.controller";
import { EnrollmentRequestBody } from "../../integration/facetec/enrollment/enrollment.models";
import { VerificationService } from "../../verification/verification.service";
import {
  IDScanRequestBody,
  MatchFaceScanRequestBody,
  PhotoIDMatchRequestBody,
} from "../../integration/facetec/PhotoIDMatch/photoIDMatch.models";
import { PhotoIDMatchController } from "../../integration/facetec/PhotoIDMatch/photoIDMatch.controller";
import { AxiosResponse } from "axios";
import { WorkflowService } from "../../workflow/workflow.service";
import {
  Enrollment,
  IDScanOnly,
  Liveness,
  PhotoIDMatch,
} from "./identityVerification.interface";
import {
  RequiredProducts,
  workflowSchema,
} from "../../workflow/workflow.schema";
import { verificationResults } from "../../verification/websocket/verification-pub-sub";
import z from "zod";
import logger  from "../../../utils/logger";

class IdentityVerificationController {
  constructor(
    private identityVerificationService: IdentityVerificationService,
    private livenessCheckController: LivenessCheckController,
    private enrollmentController: EnrollmentController,
    private photoIDMatchController: PhotoIDMatchController,
    private workflowService: WorkflowService,
    private verificationService: VerificationService
  ) {}

  async isAllowed(
    verificationId: string,
    tenantId: string,
    product: z.infer<typeof workflowSchema.products>,
    service: string
  ): Promise<boolean> {
    logger.debug({ verificationId, tenantId, product, service }, "Checking permission in workflow");
    const verification = await this.verificationService.findById({ verificationId, tenantId });
    const workflow = await this.workflowService.findById({ workflowId: verification.workflowId, tenantId });

    const requiredProducts = workflow.requiredProducts;
    return true
  }

  async checkLiveness(
    request: FastifyRequest<{ Body: LivenessRequestBody }>,
    reply: FastifyReply
  ) {
    const { verificationId } = request.params as { verificationId: string };
    const tenantId = request.headers["tenantId"] as string || request.headers["tenantid"] as string ;

    try {
      // const allowed = await this.isAllowed(
      //   verificationId,
      //   tenantId,
      //   workflowSchema.products.Enum.identity_verification,
      //   "liveness"
      // );

      // if (!allowed) {
      //   logger.warn({ verificationId }, "Liveness not allowed for this workflow");
      //   return reply.status(401).send({ message: "Not allowed to perform liveness" });
      // }

      const response = await this.livenessCheckController.checkLiveness(request);
      const data = response.data;

      const liveness: Liveness = {
        date: data.callData.date,
        faceScanSecurityChecks: data.faceScanSecurityChecks,
        scanResultBlob: data.scanResultBlob,
        success: data.success,
        wasProcessed: data.wasProcessed,
        auditTrailImage: request.body.auditTrailImage,
      };

      // await this.identityVerificationService.updateLivenessDataVerification({
      //   verificationId,
      //   facetecData: JSON.stringify({ liveness }),
      // });

      logger.info({ verificationId }, "Liveness processed");
      return reply.status(200).send(data);
    } catch (error) {
      logger.error(error, "Liveness check failed");
      return reply.status(500).send({ error: "Failed to process liveness" });
    }
  }

  async enrollUser(
    request: FastifyRequest<{ Body: EnrollmentRequestBody }>,
    reply: FastifyReply
  ) {
    const { verificationId } = request.params as { verificationId: string };
    // const tenantId = request.headers["tenantId"] as string;

    try {
      // const allowed = await this.isAllowed(
      //   verificationId,
      //   tenantId,
      //   workflowSchema.products.Enum.identity_verification,
      //   "enrollment"
      // );

      // if (!allowed) {
      //   logger.warn({ verificationId }, "Enrollment not allowed for this workflow");
      //   return reply.status(401).send({ message: "Not allowed to perform enrollment" });
      // }

      const response = await this.enrollmentController.enrollUser(request, reply);
      const data = response.data;

      // const enrollment: Enrollment = {
      //   externalDatabaseRefID: data.externalDatabaseRefID,
      //   date: data.callData.date,
      //   faceScanSecurityChecks: data.faceScanSecurityChecks,
      //   scanResultBlob: data.scanResultBlob,
      //   success: data.success,
      //   wasProcessed: data.wasProcessed,
      //   auditTrailImage: request.body.auditTrailImage,
      // };

      // await this.identityVerificationService.updateEnrollmentVerification({
      //   verificationId,
      //   facetecData: JSON.stringify({ enrollment }),
      // });

      logger.info({ verificationId }, "Enrollment processed");
      return reply.status(201).send(data);
    } catch (error) {
      logger.error(error, "Enrollment failed");
      return reply.status(500).send({ error: "Failed to enroll user" });
    }
  }

  async getEnrolledUser(
  request: FastifyRequest<{
    Params: { externalDatabaseRefID: string; workflowId: string };
    Querystring: { storeAsFaceVector?: boolean };
  }>,
  reply: FastifyReply
) {
  const tenantId = request.headers["tenantId"] as string;
  const { workflowId } = request.params;

  try {
    const workflow = await this.workflowService.findById({
      workflowId,
      tenantId,
    });

    if (!workflow) {
      logger.warn({ workflowId }, "Workflow not found");
      return reply.status(404).send({ error: "Workflow not found" });
    }

    const response: AxiosResponse = await this.enrollmentController.getEnrolledUser(request, reply);
    logger.info({ workflowId }, "Successfully retrieved enrolled user");
    return reply.status(200).send(response.data);
  } catch (error) {
    logger.error(error, "Failed to get enrolled user");
    return reply.status(500).send({ error: "Failed to get enrolled user" });
  }
}


  async postIDScanOnly(
    request: FastifyRequest<{ Body: IDScanRequestBody }>,
    reply: FastifyReply
  ) {
    const { verificationId } = request.params as { verificationId: string };
    const tenantId = request.headers["tenantId"] as string;

    try {
      // const allowed = await this.isAllowed(
      //   verificationId,
      //   tenantId,
      //   workflowSchema.products.Enum.identity_verification,
      //   "idscan"
      // );

      // if (!allowed) {
      //   logger.warn({ verificationId }, "ID Scan not allowed for this workflow");
      //   return reply.status(401).send({ message: "Not allowed to perform ID Scan" });
      // }

      const response = await this.photoIDMatchController.scanIDOnly(request, reply);
      const data = response.data;

      const idscanOnly: IDScanOnly = {
        ...data,
        idScanSecurityChecks: {
          frontAuditTrailVerificationCheckSucceeded:
            data.idScanSecurityChecks.frontAuditTrailVerificationCheckSucceeded,
          replayCheckSucceeded: data.idScanSecurityChecks.replayCheckSucceeded,
          sessionTokenCheckSucceeded: data.idScanSecurityChecks.sessionTokenCheckSucceeded,
        },
      };

      // await this.identityVerificationService.updateIDScanDataVerification({
      //   verificationId,
      //   facetecData: JSON.stringify({ idscanOnly }),
      // });

      logger.info({ verificationId }, "ID Scan processed");
      return reply.status(200).send(data);
    } catch (error) {
      logger.error(error, "ID Scan failed");
      return reply.status(500).send({ error: "Failed to perform ID Scan" });
    }
  }

  async matchIDWithThePhoto(
    request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
    reply: FastifyReply
  ) {
    const { verificationId } = request.params as { verificationId: string };
    // const tenantId = request.headers["tenantId"] as string;

    try {
      // const allowed = await this.isAllowed(
      //   verificationId,
      //   tenantId,
      //   workflowSchema.products.Enum.identity_verification,
      //   "match_id"
      // );

      // if (!allowed) {
      //   logger.warn({ verificationId }, "Match ID not allowed for this workflow");
      //   return reply.status(401).send({ message: "Not allowed to match ID with photo" });
      // }

      const response = await this.photoIDMatchController.matchIDWithThePhoto(request, reply);
      const data = response.data;

      const photoIdMatch: PhotoIDMatch = {
        ...data,
      };

      // await this.identityVerificationService.updatePhotoIdMatchDataVerification({
      //   verificationId,
      //   facetecData: JSON.stringify({ photoIdMatch }),
      // });

      logger.info({ verificationId }, "Photo ID match processed");
      return reply.status(200).send(data);
    } catch (error) {
      logger.error(error, "Match ID failed");
      return reply.status(500).send({ error: "Failed to match ID with photo" });
    }
  }

  async postMatchFaceScans(
    request: FastifyRequest<{ Body: MatchFaceScanRequestBody }>,
    reply: FastifyReply
  ) {
    const { verificationId } = request.params as { verificationId: string };

    try {
      const response = await this.photoIDMatchController.matchFaceScans(request, reply);
      const data = response.data;

      // await this.identityVerificationService.updateLivenessDataVerification({
      //   verificationId,
      //   facetecData: JSON.stringify(data),
      // });

      logger.info({ verificationId }, "Face scan matched");
      return reply.status(201).send(data);
    } catch (error) {
      logger.error(error, "Match face scan failed");
      return reply.status(500).send({ error: "Failed to match face scans" });
    }
  }

}


export { IdentityVerificationController };