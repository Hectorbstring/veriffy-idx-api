import { FastifyRequest, FastifyReply } from "fastify";
import { IdentityVerificationService } from "./identityVerification.service";
import { LivenessCheckController } from "../../integration/facetec/liveness/livenessCheck.controller";
import { LivenessRequestBody } from "../../integration/facetec/liveness/livenessCheck.models";
import { EnrollmentController } from "../../integration/facetec/enrollment/enrollment.controller";
import { EnrollmentRequestBody } from "../../integration/facetec/enrollment/enrollment.models";
import { VerificationService } from "../../verification/verification.service";
import { IDScanRequestBody,  MatchFaceScanRequestBody, PhotoIDMatchRequestBody,} from "../../integration/facetec/PhotoIDMatch/photoIDMatch.models";
import { PhotoIDMatchController } from "../../integration/facetec/PhotoIDMatch/photoIDMatch.controller";
import { AxiosResponse, HttpStatusCode } from "axios";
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
import { NotFoundException } from "../../error/common/exceptions";
import { verificationResults } from "../../verification/websocket/verification-pub-sub";

import logUsage from "../../../utils/logUsage";

class IdentityVerificationController {
  private identityVerificationService: IdentityVerificationService;
  private livenessCheckController: LivenessCheckController;
  private enrollmentController: EnrollmentController;
  private photoIDMatchController: PhotoIDMatchController;
  private workflowService: WorkflowService;
  private verificationService: VerificationService;
  
  constructor(
    identityVerificationService: IdentityVerificationService,
    livenessCheckController: LivenessCheckController,
    enrollmentController: EnrollmentController,
    photoIDMatchController: PhotoIDMatchController,
    workflowService: WorkflowService,
    verificationService: VerificationService
  ) {
    this.identityVerificationService = identityVerificationService;
    this.livenessCheckController = livenessCheckController;
    this.enrollmentController = enrollmentController;
    this.photoIDMatchController = photoIDMatchController;
    this.workflowService = workflowService;
    this.verificationService = verificationService;
  }

  async checkLiveness(
    request: FastifyRequest<{ Body: LivenessRequestBody }>,
    reply: FastifyReply
  ) {
    const requestBody = request.body;
    const { verificationId } = request.params as {
      verificationId: string;
    };
        
    const  tenantId = request.headers["tenant"] as string;
    var verification: any;
    verification = await this.verificationService.findById({
            verificationId: verificationId,
            tenantId: tenantId,
          })
    try {
      const requiredProducts =
        ((
          verification = await this.verificationService.findById({
            verificationId: verificationId,
            tenantId: tenantId,
          }),
           console.log(verification.workflowId),
          await this.workflowService.findById({
            workflowId: verification.workflowId,
            tenantId: tenantId,
          })
        ).requiredProducts) || [];

      for (const element of requiredProducts) {
        let details: string;

        if (
          element.product.includes(
            workflowSchema.products.Enum.identity_verification
          )
        ) {
          // console.log("got in");
          const response: AxiosResponse =
            await this.livenessCheckController.checkLiveness(request);

          // console.log("got out");
          const data = response.data;

          const liveness: Liveness = {
            date: data.callData.date,
            faceScanSecurityChecks: data.faceScanSecurityChecks,
            scanResultBlob: data.scanResultBlob,
            success: data.success,
            wasProcessed: data.wasProcessed,
            auditTrailImage: requestBody.auditTrailImage,
          };
          
          await this.identityVerificationService.updateLivenessDataVerification(
            {
              verificationId,
              facetecData: JSON.stringify({ liveness }),
            }
          );

          if (liveness.success) {
            details = "Liveness was processed successfully!";
          } else {
            details = "Liveness Failed!";
          }

          verificationResults.publishVerification(verificationId, {
            id: verificationId,
            status: "Liveness Performed",
            details: details,
            timestamp: new Date(),
          });
          await logUsage({  tenantId,
      productName: "liveness",
      workflowId: verification.workflowId,
      verificationId,
      usedBy:"",
      operation:"checkLiveness",
      result: details,
      thirdPartyReference: verification.thirdPartyReference,
      });

          return reply.status(200).send(data);
        }
      }

      verificationResults.publishVerification(verificationId, {
        id: verificationId,
        status: "Liveness Performed",
        details: `Liveness failed! Workflow ${verification.workflowId} is not allowed to use the Identity Verification Product!`,
        timestamp: new Date(),
      });

      return reply.status(401).send({
        message: `Workflow ${verification.workflowId} is not allowed to use the Identity Verification Product!`,
      });
    } catch (err: any) {
      verificationResults.publishVerification(verificationId, {
        id: verificationId,
        status: "Liveness Performed",
        details: `Liveness failed! The workflow to which the verification uses is not allowed to use the Identity Verification Product!`,
        timestamp: new Date(),
      });

      throw new NotFoundException(
        HttpStatusCode.NotFound,
        `Workflow ${verification.workflowId} was not found!`
      );
    }
  }

  async enrollUser(
    request: FastifyRequest<{ Body: EnrollmentRequestBody }>,
    reply: FastifyReply
  ) {
    const requestBody = request.body;

    const { verificationId } = request.params as { verificationId: string };
     const  tenantId = request.headers["tenant"] as string;

      var verification: any;
    verification = await this.verificationService.findById({
            verificationId: verificationId,
            tenantId: tenantId,
          })
    try {
      const requiredProducts=
        ((
          await this.workflowService.findById({
            workflowId: requestBody.workflowId,
            tenantId: tenantId,
          })
        ).requiredProducts) || [];

      for (const element of requiredProducts) {
        let details: string;

        if (
          element.product.includes(
            workflowSchema.products.Enum.identity_verification
          )
        ) {
          const response: AxiosResponse =
            await this.enrollmentController.enrollUser(request, reply);

          const data = response.data;

          const enrollment: Enrollment = {
            externalDatabaseRefID: data.externalDatabaseRefID,
            date: data.callData.date,
            faceScanSecurityChecks: data.faceScanSecurityChecks,
            scanResultBlob: data.scanResultBlob,
            success: data.success,
            wasProcessed: data.wasProcessed,
            auditTrailImage: requestBody.auditTrailImage,
          };

          await this.identityVerificationService.updateEnrollmentVerification({
            verificationId,
            facetecData: JSON.stringify({ enrollment }),
          });

          if (enrollment.success) {
            details = "Enrollment was processed successfully!";
          } else {
            details = "Enrollment Failed!";
          }

          verificationResults.publishVerification(verificationId, {
            id: verificationId,
            status: "Enrollment Performed",
            details: details,
            timestamp: new Date(),
          });

          await logUsage({  tenantId,
      productName: "enrollment",
      workflowId: verification.workflowId,
      verificationId,
      usedBy:"",
      operation:"enrollment",
      result: details,
      thirdPartyReference: verification.thirdPartyReference,
      });

          return reply.status(201).send(data);
        }
      }

      return reply.status(401).send({
        message:
          "This workflow is not allowed to use the Identity Verification Product!",
      });
    } catch (err: any) {
      verificationResults.publishVerification(verificationId, {
        id: verificationId,
        status: "Enrollment Performed",
        details: `Enrollment failed! The workflow to which the verification uses is not allowed to use the Identity Verification Product!`,
        timestamp: new Date(),
      });

      throw new NotFoundException(
        HttpStatusCode.NotFound,
        `Workflow ${requestBody.workflowId} was not found!`
      );
    }
  }

  async getEnrolledUser(
    request: FastifyRequest<{
      Params: { externalDatabaseRefID: string; workflowId: string };
      Querystring: { storeAsFaceVector?: boolean };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { workflowId } = request.params as { workflowId: string };
      await this.workflowService.findById({
        workflowId,
        tenantId: request.user.tenantId,
      });

      const response: AxiosResponse =
        await this.enrollmentController.getEnrolledUser(request, reply);

      return reply.status(200).send(response.data);
    } catch (err) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async matchIDWithThePhoto(
    request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
    reply: FastifyReply
  ) {
    const requestBody = request.body;
    const  tenantId = request.headers["tenant"] as string;
    const { verificationId } = request.params as {
      verificationId: string;
    };

    var verification: any;
    verification = await this.verificationService.findById({
            verificationId: verificationId,
            tenantId: tenantId,
          })
    try {
      const requiredProducts=
        ((
          await this.workflowService.findById({
            workflowId: requestBody.workflowId,
            tenantId: request.user.tenantId,
          })
        ).requiredProducts) || [];

      for (const element of requiredProducts) {
        let details: string;

        if (
          element.product.includes(
            workflowSchema.products.Enum.identity_verification
          )
        ) {
          const response: AxiosResponse =
            await this.photoIDMatchController.matchIDWithThePhoto(
              request,
              reply
            );

          const data = response.data;

          const photoIdMatchData: PhotoIDMatch = {
            didCompleteIDScanWithoutMatching:
              data.didCompleteIDScanWithoutMatching,
            matchLevel: data.matchLevel,
            matchLevelNFCToFaceMap: data.matchLevelNFCToFaceMap,
            didCompleteIDScanWithUnexpectedMedia:
              data.didCompleteIDScanWithUnexpectedMedia,
            didCompleteIDScanWithoutMatchingOCRTemplate:
              data.didCompleteIDScanWithoutMatchingOCRTemplate,
            didMatchIDScanToOCRTemplate: data.didMatchIDScanToOCRTemplate,
            digitalIDSpoofStatusEnumInt: data.digitalIDSpoofStatusEnumInt,
            externalDatabaseRefID: data.externalDatabaseRefID,
            documentData: data.documentData,
            scannedIDPhotoFaceFoundWithMinimumQuality:
              data.scannedIDPhotoFaceFoundWithMinimumQuality,
            extractedNFCImage: data.extractedNFCImage,
            extractedTextBase64JSON: data.extractedTextBase64JSON,
            faceOnDocumentStatusEnumInt: data.faceOnDocumentStatusEnumInt,
            fullIDStatusEnumInt: data.fullIDStatusEnumInt,
            idScanAgeEstimateGroupEnumInt: data.idScanAgeEstimateGroupEnumInt,
            idScanAgeEstimateGroupV2EnumInt:
              data.idScanAgeEstimateGroupV2EnumInt,
            idScanAgeV2GroupEnumInt: data.idScanAgeV2GroupEnumInt,
            faceMapAgeEstimateGroupV2: data.faceMapAgeEstimateGroupV2,
            idScanSessionId: data.idScanSessionId,
            isCompletelyDone: data.isCompletelyDone,
            isIDScanIncomplete: data.isIDScanIncomplete,
            isReadyForUserConfirmation: data.isReadyForUserConfirmation,
            mrzStatusEnumInt: data.mrzStatusEnumInt,
            nfcAuthenticationStatusEnumInt: data.nfcAuthenticationStatusEnumInt,
            nfcStatusEnumInt: data.nfcStatusEnumInt,
            ocrResults: data.ocrResults,
            photoIDFaceCrop: data.photoIDFaceCrop,
            photoIDBackCrop: data.photoIDBackCrop,
            photoIDFrontCrop: data.photoIDFrontCrop,
            photoIDNextStepEnumInt: data.photoIDNextStepEnumInt,
            photoIDPrimarySignatureCrop: data.photoIDPrimarySignatureCrop,
            photoIDSecondarySignatureCrop: data.photoIDSecondarySignatureCrop,
            photoIDTamperingEvidenceBackImage:
              data.photoIDTamperingEvidenceBackImage,
            photoIDTamperingEvidenceFrontImage:
              data.photoIDTamperingEvidenceFrontImage,
            scanResultBlob: data.scanResultBlob,
            success: data.success,
            textOnDocumentStatusEnumInt: data.textOnDocumentStatusEnumInt,
            unexpectedMediaEncounteredAtLeastOnce:
              data.unexpectedMediaEncounteredAtLeastOnce,
            wasProcessed: data.wasProcessed,
            watermarkAndHologramStatusEnumInt:
              data.watermarkAndHologramStatusEnumInt,
          };

          const { verificationId } = request.params as {
            verificationId: string;
          };

          await this.identityVerificationService.updatePhotoIdMatchDataVerification(
            {
              verificationId,
              facetecData: JSON.stringify({ photoIdMatch: photoIdMatchData }),
            }
          );

          if (photoIdMatchData.success) {
            details = "Match ID with Photo was processed successfully!";
          } else {
            details = "Match ID with Photo Failed!";
          }

          verificationResults.publishVerification(verificationId, {
            id: verificationId,
            status: "Match ID with Photo Performed",
            details: details,
            timestamp: new Date(),
          });

          await logUsage({  tenantId,
      productName: "matchId",
      workflowId: verification.workflowId,
      verificationId,
      usedBy:"",
      operation:"machId",
      result: details,
      thirdPartyReference: verification.thirdPartyReference,
      });

          return reply.status(200).send(data);
        }
      }

      verificationResults.publishVerification(verificationId, {
        id: verificationId,
        status: "Match ID with Photo Performed",
        details: `Match ID with Photo failed! Workflow ${requestBody.workflowId} is not allowed to use the Identity Verification Product!`,
        timestamp: new Date(),
      });

      return reply.status(401).send({
        message: `Workflow ${requestBody.workflowId} is not allowed to use the Identity Verification Product!`,
      });
    } catch (err: any) {
      verificationResults.publishVerification(verificationId, {
        id: verificationId,
        status: "Match ID with Photo Performed",
        details: `Match ID with Photo failed! The workflow to which the verification uses is not allowed to use the Identity Verification Product!`,
        timestamp: new Date(),
      });

      throw new NotFoundException(
        HttpStatusCode.NotFound,
        `Workflow ${requestBody.workflowId} was not found!`
      );
    }
  }

  async postMatchFaceScans(
    request: FastifyRequest<{ Body: MatchFaceScanRequestBody }>,
    reply: FastifyReply
  ) {
    try {
      const response: AxiosResponse =
        await this.photoIDMatchController.matchFaceScans(request, reply);

      const data = response.data;

      const { verificationId } = request.params as { verificationId: string };

      await this.identityVerificationService.updateLivenessDataVerification({
        verificationId,
        facetecData: JSON.stringify(data),
      });

      return reply.status(201).send(data);
    } catch (err: any) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async postIDScanOnly(
    request: FastifyRequest<{ Body: IDScanRequestBody }>,
    reply: FastifyReply
  ) {
    const requestBody = request.body;
    const  tenantId = request.headers["tenant"] as string;
    const { verificationId } = request.params as {
      verificationId: string;
    };
    // New structure
       var verification: any;
    verification = await this.verificationService.findById({
            verificationId: verificationId,
            tenantId: tenantId,
          })
    try {
      const requiredProducts =
        ((
          await this.workflowService.findById({
            workflowId: requestBody.workflowId,
            tenantId: request.user.tenantId,
          })
        ).requiredProducts) || [];

      for (const element of requiredProducts) {
        let details: string;

        if (
          element.product.includes(
            workflowSchema.products.Enum.identity_verification
          )
        ) {
          const response: AxiosResponse =
          await this.photoIDMatchController.scanIDOnly(request, reply);

          const data = response.data;

          const idscanOnly: IDScanOnly = {
            didCompleteIDScanWithUnexpectedMedia:
              data.didCompleteIDScanWithUnexpectedMedia,
            didCompleteIDScanWithoutMatchingOCRTemplate:
              data.didCompleteIDScanWithoutMatchingOCRTemplate,
            didMatchIDScanToOCRTemplate: data.didMatchIDScanToOCRTemplate,
            digitalIDSpoofStatusEnumInt: data.digitalIDSpoofStatusEnumInt,
            externalDatabaseRefID: data.externalDatabaseRefID,
            documentData: data.documentData,
            scannedIDPhotoFaceFoundWithMinimumQuality:
              data.scannedIDPhotoFaceFoundWithMinimumQuality,
            extractedNFCImage: data.extractedNFCImage,
            extractedTextBase64JSON: data.extractedTextBase64JSON,
            faceOnDocumentStatusEnumInt: data.faceOnDocumentStatusEnumInt,
            fullIDStatusEnumInt: data.fullIDStatusEnumInt,
            idScanAgeEstimateGroupEnumInt: data.idScanAgeEstimateGroupEnumInt,
            idScanAgeEstimateGroupV2EnumInt:
              data.idScanAgeEstimateGroupV2EnumInt,
            idScanAgeV2GroupEnumInt: data.idScanAgeV2GroupEnumInt,
            idScanSecurityChecks: {
              frontAuditTrailVerificationCheckSucceeded:
                data.idScanSecurityChecks
                  .frontAuditTrailVerificationCheckSucceeded,
              replayCheckSucceeded:
                data.idScanSecurityChecks.replayCheckSucceeded,
              sessionTokenCheckSucceeded:
                data.idScanSecurityChecks.replayCheckSucceeded,
            },
            isCompletelyDone: data.isCompletelyDone,
            isIDScanIncomplete: data.isIDScanIncomplete,
            isReadyForUserConfirmation: data.isReadyForUserConfirmation,
            mrzStatusEnumInt: data.mrzStatusEnumInt,
            nfcAuthenticationStatusEnumInt: data.nfcAuthenticationStatusEnumInt,
            nfcStatusEnumInt: data.nfcStatusEnumInt,
            ocrResults: data.ocrResults,
            photoIDFaceCrop: data.photoIDFaceCrop,
            photoIDBackCrop: data.photoIDBackCrop,
            photoIDFrontCrop: data.photoIDFrontCrop,
            photoIDNextStepEnumInt: data.photoIDNextStepEnumInt,
            photoIDPrimarySignatureCrop: data.photoIDPrimarySignatureCrop,
            photoIDSecondarySignatureCrop: data.photoIDSecondarySignatureCrop,
            photoIDTamperingEvidenceBackImage:
              data.photoIDTamperingEvidenceBackImage,
            photoIDTamperingEvidenceFrontImage:
              data.photoIDTamperingEvidenceFrontImage,
            scanResultBlob: data.scanResultBlob,
            success: data.success,
            textOnDocumentStatusEnumInt: data.textOnDocumentStatusEnumInt,
            unexpectedMediaEncounteredAtLeastOnce:
              data.unexpectedMediaEncounteredAtLeastOnce,
            wasProcessed: data.wasProcessed,
            watermarkAndHologramStatusEnumInt:
              data.watermarkAndHologramStatusEnumInt,
          };

          const { verificationId } = request.params as {
            verificationId: string;
          };

          await this.identityVerificationService.updateIDScanDataVerification({
            verificationId,
            facetecData: JSON.stringify({ idscanOnly }),
          });

          if (idscanOnly.success) {
            details = "ID scan was processed successfully!";
          } else {
            details = "ID scan Failed!";
          }

          verificationResults.publishVerification(verificationId, {
            id: verificationId,
            status: "ID Scan Performed",
            details: details,
            timestamp: new Date(),
          });
          
          await logUsage({  tenantId,
      productName: "idScan",
      workflowId: verification.workflowId,
      verificationId,
      usedBy:"",
      operation:"enrollment",
      result: details,
      thirdPartyReference: verification.thirdPartyReference,
      });
          return reply.status(200).send(data);
        }
      }

      verificationResults.publishVerification(verificationId, {
        id: verificationId,
        status: "ID scan Performed",
        details: `ID scan failed! Workflow ${requestBody.workflowId} is not allowed to use the Identity Verification Product!`,
        timestamp: new Date(),
      });

      return reply.status(401).send({
        message: `Workflow ${requestBody.workflowId} is not allowed to use the Identity Verification Product!`,
      });
    } catch (err: any) {
      verificationResults.publishVerification(verificationId, {
        id: verificationId,
        status: "ID scan Performed",
        details: `ID scan failed! The workflow to which the verification uses is not allowed to use the Identity Verification Product!`,
        timestamp: new Date(),
      });

      throw new NotFoundException(
        HttpStatusCode.NotFound,
        `Workflow ${requestBody.workflowId} was not found!`
      );
    }
  }
}
export { IdentityVerificationController };
