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

class IdentityVerificationService {
  async updateLivenessDataVerification({
    verificationId,
    facetecData,
  }: IdentityVerificationProps) {
    const verification = await new VerificationService(
      new WorkflowService()
    ).findById(verificationId);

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

    const progressPercentage: number = await this.calculateProgress();

    const newIdentityVerification = await prismaClient.verification.update({
      where: { verificationId },
      data: {
        attempts: { increment: 1 },
        identity_verification: {
          update: {
            results: [currentResults],
            startedAt: new Date(),
            retryCount: { increment: 1 },
            progress: progressPercentage,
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
    ).findById(verificationId);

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

    const progressPercentage: number = await this.calculateProgress();

    const newIdentityVerification = await prismaClient.verification.update({
      where: { verificationId },
      data: {
        attempts: { increment: 1 },
        identity_verification: {
          update: {
            results: [currentResults],
            startedAt: new Date(),
            retryCount: { increment: 1 },
            progress: progressPercentage,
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
    ).findById(verificationId);

    console.log(photoIdMatchData.photoIDNextStepEnumInt);

    let resultsObject: PhotoIDMatch =
      verification.products.identity_verification?.results[0]?.photoIdMatch ?? {};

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

    let progress: number =
      verification.products.identity_verification?.progress ?? 0;
    let isComplete: boolean = verification.isComplete;

    if (photoIdMatchData.isCompletelyDone) {
      isComplete = photoIdMatchData.isCompletelyDone;

      if (photoIdMatchData.success) {
        //  Gotta find a way to calculate progress
        // progress = this.calculateProgress()

        progress = 100;
      }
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
            retryCount: { increment: 1 },
            progress: progress,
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
    ).findById(verificationId);

    console.log(idScanData.photoIDNextStepEnumInt);

    let resultsObject: IDScanOnly =
      verification.products.identity_verification?.results[0]?.idscanOnly ?? {};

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

    let progress: number =
      verification.products.identity_verification?.progress ?? 0;
    let isComplete: boolean = verification.isComplete;

    if (idScanData.isCompletelyDone) {
      isComplete = idScanData.isCompletelyDone;

      if (idScanData.success) {
        //  Gotta find a way to calculate progress
        // progress = this.calculateProgress()

        progress = 100;
      }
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
        isComplete: isComplete,
        identity_verification: {
          update: {
            results: [newResult],
            startedAt: new Date(),
            retryCount: { increment: 1 },
            progress: progress,
          },
        },
      },
    });

    return newIdentityVerification;
  }

  async calculateProgress(): Promise<number> {
    // Check how many steps are on the vector

    // Check how many of them have the attribute "success" as "true"

    // According to that calculate the percentage

    // Return the percentage
    return 100;
  }
}
export { IdentityVerificationService };
