import { FastifyRequest, FastifyReply } from "fastify";
import { IdentityVerificationService } from "./identityVerification.service";
import { LivenessCheckController } from "../../integration/facetec/liveness/livenessCheck.controller";
import { LivenessRequestBody } from "../../integration/facetec/liveness/livenessCheck.models";
import { EnrollmentController } from "../../integration/facetec/enrollment/enrollment.controller";
import { EnrollmentRequestBody } from "../../integration/facetec/enrollment/enrollment.models";
import { VerificationService } from "../../verification/verification.service";
import { ProcessRequestController } from "../../integration/facetec/process-request/processRequestController";
import {
  IDScanRequestBody,
  MatchFaceScanRequestBody,
  PhotoIDMatchRequestBody,
} from "../../integration/facetec/PhotoIDMatch/photoIDMatch.models";
import { PhotoIDMatchController } from "../../integration/facetec/PhotoIDMatch/photoIDMatch.controller";
import axios, { AxiosResponse } from "axios";
import { WorkflowService } from "../../workflow/workflow.service";
import {
  Enrollment,
  IDScanOnly,
  Liveness,
  PhotoIDMatch,
} from "./identityVerification.interface";
import { workflowSchema } from "../../workflow/workflow.schema";
import z from "zod";
import logger from "../../../utils/logger";
import { ProcessIDScanRequestBody, ProcessLivenessRequestBody, ProcessWithExternalReferenceRequestBody } from "../../integration/facetec/process-request/processRequest.model";
import { saveVerificationResult } from "./saveVerificationResult";

// ------------------- UTIL PARA MASCARAR DADOS SENSÍVEIS -------------------
function maskSensitiveId(id?: string) {
  if (!id || id.length < 10) return "***MASKED***";
  return `${id.substring(0, 5)}...${id.substring(id.length - 5)}`;
}
// --------------------------------------------------------------------------

class IdentityVerificationController {
  constructor(
    private identityVerificationService: IdentityVerificationService,
    private livenessCheckController: LivenessCheckController,
    private enrollmentController: EnrollmentController,
    private photoIDMatchController: PhotoIDMatchController,
    private workflowService: WorkflowService,
    private verificationService: VerificationService,
    private processRequestController: ProcessRequestController
  ) {}

  async isAllowed(
    verificationId: string,
    tenantId: string,
    product: z.infer<typeof workflowSchema.products>,
    service: string
  ): Promise<boolean> {
    logger.debug(
      { verificationId: maskSensitiveId(verificationId), tenantId, product, service },
      "Checking permission in workflow"
    );
    const verification = await this.verificationService.findById({ verificationId, tenantId });
    const workflow = await this.workflowService.findById({ workflowId: verification.workflowId, tenantId });
    return true;
  }

  async processRequest(
    request: FastifyRequest<{ Body: ProcessIDScanRequestBody | ProcessLivenessRequestBody | ProcessWithExternalReferenceRequestBody }>,
    reply: FastifyReply
  ) {
    const { operation, requestBlob, externalDatabaseRefID } = request.body as any;

    if (!requestBlob || requestBlob.trim() === "") {
      return reply.status(400).send({ error: "Missing requestBlob field" });
    }

    type ProcessorType = "INITIALIZATION" | "LIVENESS" | "ID_SCAN" | "ENROLL_3D" | "MATCH_3D_3D" | "MATCH_3D_2D" | "MATCH_3D_2DIDSCAN";
    const OpPolicy: Record<ProcessorType, { requiresExternalDatabaseRefID: boolean }> = {
      INITIALIZATION: { requiresExternalDatabaseRefID: false },
      LIVENESS: { requiresExternalDatabaseRefID: false },
      ID_SCAN: { requiresExternalDatabaseRefID: true },
      ENROLL_3D: { requiresExternalDatabaseRefID: true },
      MATCH_3D_3D: { requiresExternalDatabaseRefID: true },
      MATCH_3D_2D: { requiresExternalDatabaseRefID: true },
      MATCH_3D_2DIDSCAN: { requiresExternalDatabaseRefID: true },
    };

    if (!operation || !(operation in OpPolicy)) {
      logger.warn({ operation }, "Invalid operation field");
      return reply.status(400).send({ error: "Field operation is missing or invalid" });
    }

    if (OpPolicy[operation as ProcessorType].requiresExternalDatabaseRefID) {
      logger.info(`Operation ${operation} requires externalDatabaseRefID, proceeding with it.`);
      logger.info('Validating externalDatabaseRefID: ' + maskSensitiveId(externalDatabaseRefID));
      if (!externalDatabaseRefID || externalDatabaseRefID.trim() === "") {
        return reply.status(400).send({ error: "Missing externalDatabaseRefID field" });
      }
    } else {
      logger.info(`Operation ${operation} does not require externalDatabaseRefID, proceeding without it.`);
    }

    const tenantId = request.headers["tenantId"] as string || request.headers["tenantid"] as string;

    try {
      logger.info("Sending request to Biometric API");
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/process-request`,
        { requestBlob, externalDatabaseRefID },
        {
          headers: {
            "X-Device-Key": request.headers["X-Device-Key"],
            "Content-Type": request.headers["content-type"],
            "X-Testing-API-Header": request.headers["X-Testing-API-Header"]
          },
        }
      );
      logger.info(`Request to Biometric API successful for ${operation}`);

      const responseData = response?.data ?? {};
      const timestamp = responseData.date ?? new Date().toISOString();

      let verificationId: string | undefined =
        (request.body as { verificationId?: string })?.verificationId ||
        (request.params as { verificationId?: string })?.verificationId;

      if (operation !== "INITIALIZATION") {
        if (!verificationId) {
          logger.error("Missing verificationId in request (body or params)");
          return reply.status(400).send({ error: "verificationId is required" });
        }

        const verification = await this.verificationService.findById({ verificationId, tenantId });
        if (!verification.thirdPartyReference) {
          logger.error("Missing thirdPartyReference in request");
          return reply.status(400).send({ error: "thirdPartyReference is required" });
        }

        const x_ip = request.headers["x-forwarded-for"];
        saveVerificationResult(verification.thirdPartyReference, verificationId, x_ip);
        logger.info(`Saved verification result for thirdPartyReference: ${maskSensitiveId(verification.thirdPartyReference)}`);
      } else {
        logger.info("Skipping verificationId check for INITIALIZATION operation");
      }

      switch (operation) {
        case "LIVENESS": {
          const liveness: Liveness = {
            date: responseData?.callData?.date ?? timestamp,
            additionalSessionData: responseData?.additionalSessionData,
            success: responseData?.success,
            livenessProven: responseData?.wasProcessed || responseData?.livenessProven,
            auditTrailImage: responseData?.auditTrailImage,
            ageV2GroupEnumInt: responseData?.ageV2GroupEnumInt,
          };
          await this.identityVerificationService.updateLivenessDataVerification({
            verificationId,
            facetecData: JSON.stringify({ liveness }),
          });
          logger.info({ verificationId: maskSensitiveId(verificationId) }, "Liveness processed");
          break;
        }

        case "ENROLL_3D": {
          const enrollment: Enrollment = {
            externalDatabaseRefID: responseData?.externalDatabaseRefID,
            date: responseData?.callData?.date ?? timestamp,
            livenessProven: responseData?.livenessProven,
            success: responseData?.success,
            ageV2GroupEnumInt: responseData?.ageV2GroupEnumInt,
            auditTrailImage: responseData?.auditTrailImage,
            additionalSessionData: responseData?.additionalSessionData,
          };
          await this.identityVerificationService.updateEnrollmentVerification({
            verificationId,
            facetecData: JSON.stringify({ enrollment }),
          });
          logger.info({ verificationId: maskSensitiveId(verificationId) }, "Enrollment processed");
          break;
        }

        case "ID_SCAN": {
          const idscanOnly: IDScanOnly = { ...responseData };
          await this.identityVerificationService.updateIDScanDataVerification({
            verificationId,
            facetecData: JSON.stringify({ idscanOnly }),
          });
          logger.info({ verificationId: maskSensitiveId(verificationId) }, "ID Scan processed");
          break;
        }

        case "MATCH_3D_3D":
        case "MATCH_3D_2DIDSCAN": {
          const photoIdMatch: PhotoIDMatch = { ...responseData };
          await this.identityVerificationService.updatePhotoIdMatchDataVerification({
            verificationId,
            facetecData: JSON.stringify({ photoIdMatch }),
          });
          logger.info({ verificationId: maskSensitiveId(verificationId) }, "Photo ID match processed");
          break;
        }
      }

      return reply.status(200).send(responseData);
    } catch (error) {
      logger.error(error, "Failed to process biometric request or store data in database");
      return reply.status(500).send({ error: "An error occurred while processing the request" });
    }
  }

  async checkLiveness(
    request: FastifyRequest<{ Body: LivenessRequestBody }>,
    reply: FastifyReply
  ) {
    const { verificationId } = request.params as { verificationId: string };
    const tenantId = request.headers["tenantId"] as string || request.headers["tenantid"] as string;

    try {
      const response = await this.livenessCheckController.checkLiveness(request);
      const data = response.data;

      const liveness: Liveness = {
        date: data.callData.date,
        success: data.success,
        livenessProven: data.wasProcessed || data.livenessProven,
        auditTrailImage: request.body.auditTrailImage,
      };

      await this.identityVerificationService.updateLivenessDataVerification({
        verificationId,
        facetecData: JSON.stringify({ liveness }),
      });

      logger.info({ verificationId: maskSensitiveId(verificationId) }, "Liveness processed");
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

    try {
      const response = await this.enrollmentController.enrollUser(request, reply);
      const data = response.data;

      const enrollment: Enrollment = {
        externalDatabaseRefID: data.externalDatabaseRefID,
        date: data.callData.date,
        ...data,
        ageV2GroupEnumInt: data?.ageV2GroupEnumInt,
        additionalSessionData: data?.additionalSessionData,
        scanResultBlob: data.scanResultBlob,
        success: data.success,
        wasProcessed: data.wasProcessed,
        auditTrailImage: request.body.auditTrailImage,
      };

      await this.identityVerificationService.updateEnrollmentVerification({
        verificationId,
        facetecData: JSON.stringify({ enrollment }),
      });

      logger.info({ verificationId: maskSensitiveId(verificationId) }, "Enrollment processed");
      return reply.status(201).send(data);
    } catch (error) {
      logger.error(error, "Enrollment failed");
      return reply.status(500).send({ error: "Failed to enroll user" });
    }
  }

  async getEnrolledUser(
    request: FastifyRequest<{ Params: { externalDatabaseRefID: string; workflowId: string }; Querystring: { storeAsFaceVector?: boolean } }>,
    reply: FastifyReply
  ) {
    const tenantId = request.headers["tenantId"] as string;
    const { workflowId } = request.params;

    try {
      const workflow = await this.workflowService.findById({ workflowId, tenantId });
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

      await this.identityVerificationService.updateIDScanDataVerification({
        verificationId,
        facetecData: JSON.stringify({ idscanOnly }),
      });

      logger.info({ verificationId: maskSensitiveId(verificationId) }, "ID Scan processed");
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

    try {
      const response = await this.photoIDMatchController.matchIDWithThePhoto(request, reply);
      const data = response.data;

      const photoIdMatch: PhotoIDMatch = { ...data };

      await this.identityVerificationService.updatePhotoIdMatchDataVerification({
        verificationId,
        facetecData: JSON.stringify({ photoIdMatch }),
      });

      logger.info({ verificationId: maskSensitiveId(verificationId) }, "Photo ID match processed");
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

      await this.identityVerificationService.updateLivenessDataVerification({
        verificationId,
        facetecData: JSON.stringify(data),
      });

      logger.info({ verificationId: maskSensitiveId(verificationId) }, "Face scan matched");
      return reply.status(201).send(data);
    } catch (error) {
      logger.error(error, "Match face scan failed");
      return reply.status(500).send({ error: "Failed to match face scans" });
    }
  }
}

export { IdentityVerificationController };
