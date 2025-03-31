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

class IdentityVerificationService {
  constructor(
    private readonly workflowService: WorkflowService,
    // private readonly verificationService: VerificationService
  ) {}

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
    
    console.log(" access")
    const progressPercentage: number = await this.calculateProgress(
      verificationId
    );

    console.log("got out")
    // new VerificationService(this.workflowService).updateVerification(verificationId);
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

    const progressPercentage: number = await this.calculateProgress(
      verificationId
    );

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
    ).findById(verificationId);

    console.log(photoIdMatchData.photoIDNextStepEnumInt);

    // let resultsObject: PhotoIDMatch =
    // verification.products.identity_verification?.results[0]?.photoIdMatch ?? {};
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
    
    let progress: number;
      // verification.products.identity_verification?.progress ?? 0;
    // let isComplete: boolean = verification.isComplete;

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
            // progress: progress,
          },
        },
      },
    });

    if (photoIdMatchData.isCompletelyDone) {
      // isComplete = photoIdMatchData.isCompletelyDone;

      if (photoIdMatchData.success) {
        //  Gotta find a way to calculate progress
        progress = await this.calculateProgress(verificationId);

        // progress = 100;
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
    ).findById(verificationId);

    console.log(idScanData.photoIDNextStepEnumInt);

    // let resultsObject: IDScanOnly =
    // verification.products.identity_verification?.results[0]?.idscanOnly ?? {};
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

    let progress: number;
      // verification.products.identity_verification?.progress ?? 0;
    // let isComplete: boolean = verification.isComplete;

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
      // isComplete = photoIdMatchData.isCompletelyDone;

      if (idScanData.success) {
        //  Gotta find a way to calculate progress
        progress = await this.calculateProgress(verificationId);

        // progress = 100;
      }
    }

    return newIdentityVerification;
  }

  async calculateProgress(verificationId: string): Promise<number> {

    console.log("got in the calculator")
    // Check how many steps are on the vector
    const verification = await new VerificationService(
      this.workflowService
    ).findById(verificationId);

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
    if(progress == 100){
      verification.isComplete=true;
      status = Status.Completed
    }

    await prismaClient.verification.update({
      where: { verificationId },
      data: {
        isComplete: verification.isComplete,
        identity_verification: {
          update: {
            progress: progress,
            status: status
          }
        }
      }
    })

    console.log(`Progress percentage is ${progress}%`)

    return progress;
    // return 100;
  }
}
export { IdentityVerificationService };
