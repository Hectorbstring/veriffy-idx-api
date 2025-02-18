import prismaClient from "../../../database";
import { VerificationService } from "../../verification/verification.service";
import { WorkflowService } from "../../workflow/workflow.service";
import { IdentityVerificationProps, IDScanOnly } from "./identityVerification.interface";

class IdentityVerificationService {
  async updateLivenessDataVerification({ verificationId, facetecData }: IdentityVerificationProps) {

    const verification = await new VerificationService(new WorkflowService()).findById(verificationId); 
    
    let currentResults = (verification.products.identity_verification?.results && verification.products.identity_verification.results[0]) || {};

    const newLivenessData = JSON.parse(facetecData);

    currentResults.liveness = {
      ...currentResults.liveness,
      ...newLivenessData,
    };

    const progressPercentage:Number = await this.calculateProgress();

    const newIdentityVerification = await prismaClient.verification.update({
      where:{verificationId},
      data: {
        attempts: {increment: 1},
        identity_verification: {
          update: {
            results: [currentResults],
            startedAt: new Date(),
            retryCount: {increment: 1},
            progress: progressPercentage,
          },
        },
      },
    });

    return newIdentityVerification;
  }

  async updateIDScanDataVerification({ verificationId, facetecData }: IdentityVerificationProps) {

    const idScanData: IDScanOnly = JSON.parse(facetecData);

    const verification = await new VerificationService(new WorkflowService()).findById(verificationId); 
    
    let currentResults;

    const resultsArray = verification.products.identity_verification?.results;

    if (Array.isArray(resultsArray) && resultsArray.length > 0) {
      currentResults = resultsArray[0] as IDScanOnly; 
  
        idScanData.photoIDFrontCrop = currentResults.photoIDFrontCrop;
        idScanData.photoIDFaceCrop = currentResults.photoIDFaceCrop;
        idScanData.photoIDPrimarySignatureCrop = currentResults.photoIDPrimarySignatureCrop;
        
        if(idScanData.photoIDBackCrop === ""){
          idScanData.photoIDBackCrop = currentResults.photoIDBackCrop;
        }
      }

      // const progress: Number = this.calculateProgress();
  
      const newIdentityVerification = await prismaClient.verification.update({
        where:{verificationId},
        data: {
          attempts: {increment: 1},
          identity_verification: {
            update: {
              results:[idScanData],
              startedAt: new Date(),
              retryCount: {increment: 1},
              progress: 33.3,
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
    return 1;
  }
}
export { IdentityVerificationService };