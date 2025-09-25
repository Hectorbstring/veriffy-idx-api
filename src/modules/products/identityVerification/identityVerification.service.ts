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
  ).findByIdOnly({ verificationId });

  // Ensure we operate on a copy of the results array
  const resultsArray: Record<string, any>[] =
    (verification.products.identity_verification?.results as Record<
      string,
      any
    >[])?.slice() || [];

  // Ensure there is at least one result object to merge into
  if (resultsArray.length === 0) resultsArray.push({});

  const newLivenessData: Liveness = JSON.parse(facetecData).liveness;

  const lastIndex = resultsArray.length - 1;
  const merged = {
    ...resultsArray[lastIndex],
    liveness: { ...newLivenessData },
  };
  resultsArray[lastIndex] = merged;

  console.log("After Update:", merged);

  // Persist merged array (do not set progress here; calculateProgress will update it)
  await prismaClient.verification.update({
    where: { verificationId },
    data: {
      attempts: { increment: 1 },
      identity_verification: {
        update: {
          results: resultsArray,
          startedAt: new Date(),
          retryCount: { increment: 1 },
        },
      },
    },
  });

  // Recalculate progress after persisting the new result
  await this.calculateProgress(verificationId);

  // Return the latest verification object
  return await new VerificationService(new WorkflowService()).findByIdOnly({
    verificationId,
  });
}

async updateEnrollmentVerification({
  verificationId,
  facetecData,
}: IdentityVerificationProps) {
  const verification = await new VerificationService(
    new WorkflowService()
  ).findByIdOnly({ verificationId });

  const resultsArray: Record<string, any>[] =
    (verification.products.identity_verification?.results as Record<
      string,
      any
    >[])?.slice() || [];

  if (resultsArray.length === 0) resultsArray.push({});

  const newEnrollment: Enrollment = JSON.parse(facetecData).enrollment;

  const lastIndex = resultsArray.length - 1;
  const merged = {
    ...resultsArray[lastIndex],
    enrollment: { ...newEnrollment },
  };
  resultsArray[lastIndex] = merged;

  console.log("After Update:", merged);

  await prismaClient.verification.update({
    where: { verificationId },
    data: {
      attempts: { increment: 1 },
      identity_verification: {
        update: {
          status: "complete",
          results: resultsArray,
          startedAt: new Date(),
          retryCount: { increment: 1 },
          progress: 100,
        },
      },
    },
  });

  // Enrollment may finish steps — recalc progress
  await this.calculateProgress(verificationId);

  return await new VerificationService(new WorkflowService()).findByIdOnly({
    verificationId,
  });
}

async updatePhotoIdMatchDataVerification({
  verificationId,
  facetecData,
}: IdentityVerificationProps) {
  const facetecParsed = JSON.parse(facetecData);

  // Reduz photoIdMatch
  let photoIdMatchData: Record<string, any> = {
    responseBlob: facetecParsed.photoIdMatch.responseBlob,
    date: facetecParsed.photoIdMatch?.httpCallInfo?.date ?? null,
  didError: facetecParsed.photoIdMatch?.didError ?? false,
  };

  const verification = await new VerificationService(
    new WorkflowService()
  ).findByIdOnly({ verificationId });

  const resultsArray: Record<string, any>[] =
    (verification.products.identity_verification?.results as Record<
      string,
      any
    >[])?.slice() || [];

  if (resultsArray.length === 0) resultsArray.push({});

  // pega a última posição
  const lastIndex = resultsArray.length - 1;

  // Se houver facetec_db_results no último results, merge no photoIdMatch
  const facetecDbResults =
    resultsArray[lastIndex]?.facetec_db_results ?? {};

  photoIdMatchData = {
  ...photoIdMatchData,
  enrollment3d: facetecDbResults.enrollment3d,
  match3d2dIdscan: facetecDbResults.match3d2dIdscan,
};

  // preservar crops, como já fazia
  const previousPhotoIdMatch =
    (resultsArray[lastIndex]?.photoIdMatch as Partial<PhotoIDMatch>) || {};

  if (
    photoIdMatchData.photoIDNextStepEnumInt === 0 ||
    photoIdMatchData.photoIDNextStepEnumInt === 2
  ) {
    return;
  } else if (photoIdMatchData.photoIDNextStepEnumInt === 3) {
    photoIdMatchData.photoIDFrontCrop =
      photoIdMatchData.photoIDFrontCrop ?? previousPhotoIdMatch.photoIDFrontCrop;
    photoIdMatchData.photoIDFaceCrop =
      photoIdMatchData.photoIDFaceCrop ?? previousPhotoIdMatch.photoIDFaceCrop;
    photoIdMatchData.photoIDPrimarySignatureCrop =
      photoIdMatchData.photoIDPrimarySignatureCrop ??
      previousPhotoIdMatch.photoIDPrimarySignatureCrop;
  } else if (photoIdMatchData.photoIDNextStepEnumInt === 4) {
    photoIdMatchData.photoIDFrontCrop =
      photoIdMatchData.photoIDFrontCrop ?? previousPhotoIdMatch.photoIDFrontCrop;
    photoIdMatchData.photoIDBackCrop =
      photoIdMatchData.photoIDBackCrop ?? previousPhotoIdMatch.photoIDBackCrop;
    photoIdMatchData.photoIDFaceCrop =
      photoIdMatchData.photoIDFaceCrop ?? previousPhotoIdMatch.photoIDFaceCrop;
    photoIdMatchData.photoIDPrimarySignatureCrop =
      photoIdMatchData.photoIDPrimarySignatureCrop ??
      previousPhotoIdMatch.photoIDPrimarySignatureCrop;
  }

 // remove facetec_db_results antes de fundir
const { facetec_db_results, ...rest } = resultsArray[lastIndex] || {};

const merged = {
  ...rest,
  photoIdMatch: photoIdMatchData,
};

resultsArray[lastIndex] = merged;

  // salva
  await prismaClient.verification.update({
    where: { verificationId },
    data: {
      attempts: { increment: 1 },
      identity_verification: {
        update: {
          status: "complete",
          results: resultsArray,
          startedAt: new Date(),
          progress: 100,
        },
      },
    },
  });

  if (photoIdMatchData.isCompletelyDone && photoIdMatchData.success) {
    await this.calculateProgress(verificationId);
  }

  return await new VerificationService(new WorkflowService()).findByIdOnly({
    verificationId,
  });
}

async updateIDScanDataVerification({
  verificationId,
  facetecData,
}: IdentityVerificationProps) {
  const idScanData: IDScanOnly = JSON.parse(facetecData).idscanOnly;

  const verification = await new VerificationService(
    new WorkflowService()
  ).findByIdOnly({ verificationId });

  const resultsArray: Record<string, any>[] =
    (verification.products.identity_verification?.results as Record<
      string,
      any
    >[])?.slice() || [];

  if (resultsArray.length === 0) resultsArray.push({});

  const lastIndex = resultsArray.length - 1;
  const previousIdScan =
    (resultsArray[lastIndex]?.idscanOnly as Partial<IDScanOnly>) || {};

  if (
    idScanData.photoIDNextStepEnumInt === 0 ||
    idScanData.photoIDNextStepEnumInt === 2
  ) {
    return; // same behavior as before
  } else if (idScanData.photoIDNextStepEnumInt === 3) {
    idScanData.photoIDFrontCrop =
      idScanData.photoIDFrontCrop ?? previousIdScan.photoIDFrontCrop;
    idScanData.photoIDFaceCrop =
      idScanData.photoIDFaceCrop ?? previousIdScan.photoIDFaceCrop;
    idScanData.photoIDPrimarySignatureCrop =
      idScanData.photoIDPrimarySignatureCrop ??
      previousIdScan.photoIDPrimarySignatureCrop;
  } else if (idScanData.photoIDNextStepEnumInt === 4) {
    idScanData.photoIDFrontCrop =
      idScanData.photoIDFrontCrop ?? previousIdScan.photoIDFrontCrop;
    idScanData.photoIDBackCrop =
      idScanData.photoIDBackCrop ?? previousIdScan.photoIDBackCrop;
    idScanData.photoIDFaceCrop =
      idScanData.photoIDFaceCrop ?? previousIdScan.photoIDFaceCrop;
    idScanData.photoIDPrimarySignatureCrop =
      idScanData.photoIDPrimarySignatureCrop ??
      previousIdScan.photoIDPrimarySignatureCrop;
  }

  const merged = {
    ...resultsArray[lastIndex],
    idscanOnly: { ...idScanData },
  };

  resultsArray[lastIndex] = merged;

  await prismaClient.verification.update({
    where: { verificationId },
    data: {
      attempts: { increment: 1 },
      identity_verification: {
        update: {
          status: "complete",
          results: resultsArray,
          startedAt: new Date(),
          retryCount: { increment: 1 },
          progress: 100,
        },
      },
    },
  });

  if (idScanData.isCompletelyDone && idScanData.success) {
    await this.calculateProgress(verificationId);
  }

  return await new VerificationService(new WorkflowService()).findByIdOnly({
    verificationId,
  });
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
