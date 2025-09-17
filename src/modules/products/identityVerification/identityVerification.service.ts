import { access } from "fs";
import prismaClient from "../../../database";
import { VerificationService } from "../../verification/verification.service";
import { WorkflowService } from "../../workflow/workflow.service";
import {
  Enrollment,
  IdentityVerificationProps,
  IDScanOnly,
  Liveness,
  PhotoIDMatch,
} from "./identityVerification.interface";
import { Status } from "../../metrics";
import { workflowResults } from "../../verification/websocket/verification-pub-sub";
import { triggerWebhook } from "../../../utils/webhooks";
import logger from "../../../utils/logger";

class IdentityVerificationService {
  constructor(private readonly workflowService: WorkflowService) {}

  
  async updateLivenessDataVerification({
    verificationId,
    facetecData,
  }: IdentityVerificationProps) {
    const verification = await new VerificationService(
      new WorkflowService()
    ).findByIdOnly({verificationId});

    let currentResults =
      (verification.products.identity_verification?.results?.[0] as Record<
        string,
        any
      >) || {};

    const newLivenessData: Liveness = JSON.parse(facetecData).liveness;

    currentResults = {
      ...currentResults,
      liveness: { ...newLivenessData },
    };

    console.log("After Update:", currentResults);

    

    console.log(" access");
    const progress= await this.calculateProgress(verificationId);

    console.log("got out");

    const newIdentityVerification = await prismaClient.verification.update({
      where: { verificationId },
      data: {
        attempts: { increment: 1 },
        identity_verification: {
          update: {
            results: [currentResults],
            startedAt: new Date(),
            retryCount: { increment: 1 },
            progress,
          },
        },
      },
    });
    return newIdentityVerification;
  }

  async updateEnrollmentVerification({
    verificationId,
    facetecData,
  }: IdentityVerificationProps) {
    const verification = await new VerificationService(
      new WorkflowService()
    ).findByIdOnly({verificationId});

    let currentResults =
      (verification.products.identity_verification?.results?.[0] as Record<
        string,
        any
      >) || {};

    const newEnrollment: Enrollment = JSON.parse(facetecData).enrollment;

    currentResults = {
      ...currentResults,
      enrollment: { ...newEnrollment },
    };

    console.log("After Update:", currentResults);

    const newIdentityVerification = await prismaClient.verification.update({
      where: { verificationId },
      data: {
        attempts: { increment: 1 },
        identity_verification: {
          update: {
            results: [currentResults],
            startedAt: new Date(),
            retryCount: { increment: 1 },
          },
        },
      },
    });

    return newIdentityVerification;
  }

  async updatePhotoIdMatchDataVerification({
    verificationId,
    facetecData,
  }: IdentityVerificationProps) {
    const photoIdMatchData: PhotoIDMatch = JSON.parse(facetecData).photoIdMatch;

    const verification = await new VerificationService(
      new WorkflowService()
    ).findByIdOnly({verificationId});

    console.log(photoIdMatchData.photoIDNextStepEnumInt);

    let resultsObject: PhotoIDMatch =
      (verification.products.identity_verification?.results[0] as any)
        ?.photoIdMatch ?? {};
    if (
      photoIdMatchData.photoIDNextStepEnumInt === 0 ||
      photoIdMatchData.photoIDNextStepEnumInt === 2
    ) {
      return;
    } else if (photoIdMatchData.photoIDNextStepEnumInt === 3) {
      photoIdMatchData.photoIDFrontCrop = resultsObject.photoIDFrontCrop;
      photoIdMatchData.photoIDFaceCrop = resultsObject.photoIDFaceCrop;
      photoIdMatchData.photoIDPrimarySignatureCrop =
        resultsObject.photoIDPrimarySignatureCrop;
    } else if (photoIdMatchData.photoIDNextStepEnumInt === 4) {
      photoIdMatchData.photoIDFrontCrop = resultsObject.photoIDFrontCrop;
      photoIdMatchData.photoIDBackCrop = resultsObject.photoIDBackCrop;
      photoIdMatchData.photoIDFaceCrop = resultsObject.photoIDFaceCrop;
      photoIdMatchData.photoIDPrimarySignatureCrop =
        resultsObject.photoIDPrimarySignatureCrop;
    }

    let newResult =
      (verification.products.identity_verification?.results?.[0] as Record<
        string,
        any
      >) || {};

    newResult = {
      ...newResult,
      photoIdMatch: { ...photoIdMatchData },
    };

    if (photoIdMatchData.isCompletelyDone) {

      if (photoIdMatchData.success) {
        const progress= await this.calculateProgress(verificationId);
      }
    }
    const newIdentityVerification = await prismaClient.verification.update({
      where: { verificationId },
      data: {
        attempts: { increment: 1 },
        identity_verification: {
          update: {
            results: [newResult],
            startedAt: new Date(),
          },
        },
      },
    });

    

    return newIdentityVerification;
  }

  async updateIDScanDataVerification({
    verificationId,
    facetecData,
  }: IdentityVerificationProps) {
    const idScanData: IDScanOnly = JSON.parse(facetecData).idscanOnly;

    const verification = await new VerificationService(
      new WorkflowService()
    ).findByIdOnly({verificationId});

    console.log(idScanData.photoIDNextStepEnumInt);

    let resultsObject: IDScanOnly =
      (verification.products.identity_verification?.results[0] as any)
        ?.idscanOnly ?? {};
    if (
      idScanData.photoIDNextStepEnumInt === 0 ||
      idScanData.photoIDNextStepEnumInt === 2
    ) {
      return;
    } else if (idScanData.photoIDNextStepEnumInt === 3) {
      idScanData.photoIDFrontCrop = resultsObject.photoIDFrontCrop;
      idScanData.photoIDFaceCrop = resultsObject.photoIDFaceCrop;
      idScanData.photoIDPrimarySignatureCrop =
        resultsObject.photoIDPrimarySignatureCrop;
    } else if (idScanData.photoIDNextStepEnumInt === 4) {
      idScanData.photoIDFrontCrop = resultsObject.photoIDFrontCrop;
      idScanData.photoIDBackCrop = resultsObject.photoIDBackCrop;
      idScanData.photoIDFaceCrop = resultsObject.photoIDFaceCrop;
      idScanData.photoIDPrimarySignatureCrop =
        resultsObject.photoIDPrimarySignatureCrop;
    }

    let newResult =
      (verification.products.identity_verification?.results?.[0] as Record<
        string,
        any
      >) || {};

    newResult = {
      ...newResult,
      idscanOnly: { ...idScanData },
    };

    if (idScanData.isCompletelyDone) {
      if (idScanData.success) {
        const progress=await this.calculateProgress(verificationId)
      }
    }

    const newIdentityVerification = await prismaClient.verification.update({
      where: { verificationId },
      data: {
        attempts: { increment: 1 },
        identity_verification: {
          update: {
            results: [newResult],
            startedAt: new Date(),
            retryCount: { increment: 1 },

          },
        },
      },
    });

    

    return newIdentityVerification;
  }

  async calculateProgress(verificationId: string): Promise<number> {
  console.log("got in the calculator");

  const verification = await new VerificationService(this.workflowService).findByIdOnly({ verificationId });

  const nrOfSteps = verification.products.identity_verification?.steps.length || 0;

  let success = 0;

  const results = verification.products.identity_verification?.results[0] || {};
  const idScanResults: IDScanOnly = (results as any)?.idscanOnly;
  const LivenessResults: Liveness = (results as any)?.liveness;
  const photoIdMatchResults: PhotoIDMatch = (results as any)?.photoIdMatch;

  if (photoIdMatchResults?.success) success++;
  if (LivenessResults?.success) success++;
  if (idScanResults?.success) success++;

  const progress: number = (success / nrOfSteps) * 100;
  let status: Status = Status.Pending;

  // Buscar o workflow associado para obter tenantId
  const workflow = await this.workflowService.findById({workflowId: verification.workflowId, tenantId: ""});
  const tenantId = workflow.tenantId;

  if (progress === 100) {
    verification.isComplete = true;
    status = Status.Completed;

    workflowResults.publishWorkflow(verification.workflowId, {
      id: verification.workflowId,
      status: "Verification Completed.",
      details: `The verification verificationId: ${verification.verificationId} has been completed.`,
      timestamp: new Date(),
    });

    await triggerWebhook("verification.completed", tenantId, {
      event: "verification.completed",
      timestamp: new Date().toISOString(),
      verificationId: verification.verificationId,
      isComplete: verification.isComplete,
      hasError: verification.hasError,
    });
  
  }

  await prismaClient.verification.update({
    where: { verificationId },
    data: {
      isComplete: verification.isComplete,
      identity_verification: {
        update: {
          progress,
          status,
        },
      },
    },
  });

  logger.info(`Progress percentage is ${progress}%`);

  return progress;
}
}
export { IdentityVerificationService };
