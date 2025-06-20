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

    console.log(" access");
    await this.calculateProgress(verificationId);

    console.log("got out");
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

    if (photoIdMatchData.isCompletelyDone) {

      if (photoIdMatchData.success) {
        await this.calculateProgress(verificationId);
      }
    }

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

    if (idScanData.isCompletelyDone) {
      if (idScanData.success) {
        await this.calculateProgress(verificationId)
      }
    }

    return newIdentityVerification;
  }

  async calculateProgress(verificationId: string): Promise<number> {
    console.log("got in the calculator");
    // Check how many steps are on the vector
    const verification = await new VerificationService(
      this.workflowService
    ).findByIdOnly({verificationId});

    const nrOfSteps =
      verification.products.identity_verification?.steps.length || 0;

    let success = 0;

    // Check how many of them have the attribute "success" as "true"
    let idScanResults: IDScanOnly = (
      verification.products.identity_verification?.results[0] as any
    )?.idscanOnly;

    let LivenessResults: Liveness = (
      verification.products.identity_verification?.results[0] as any
    )?.liveness;

    let photoIdMatchResults: PhotoIDMatch = (
      verification.products.identity_verification?.results[0] as any
    )?.photoIdMatch;

    if (photoIdMatchResults) {
      if (photoIdMatchResults.success) {
        success++;
      }
    }
    if (LivenessResults) {
      if (LivenessResults.success) {
        success++;
      }
    }
    if (idScanResults) {
      if (idScanResults.success) {
        success++;
      }
    }

    // According to that calculate the percentage

    console.log(success);
    console.log(nrOfSteps);

    const progress: number = (success / nrOfSteps) * 100;
    let status: Status = Status.Pending;

    // updating isCmoplete if verification is at 100%
    if (progress == 100) {
      verification.isComplete = true;
      status = Status.Completed;

      workflowResults.publishWorkflow(verification.workflowId, {
        id: verification.workflowId,
        status: "Verification Completed.",
        details: `The verification verificationId: ${verification.verificationId} has been completed.`,
        timestamp: new Date(),
      });
    }

    await prismaClient.verification.update({
      where: { verificationId },
      data: {
        isComplete: verification.isComplete,
        identity_verification: {
          update: {
            progress: progress,
            status: status,
          },
        },
      },
    });

    console.log(`Progress percentage is ${progress}%`);

    return progress;
  }
}
export { IdentityVerificationService };
