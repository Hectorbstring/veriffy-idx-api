import prismaClient from "../../../database";
import { VerificationService } from "../../verification/verification.service";
import { WorkflowService } from "../../workflow/workflow.service";
import { IdentityVerificationProps } from "./identityVerification.interface";

class IdentityVerificationService {
  async updateVerification({ verificationId, facetecData }: IdentityVerificationProps) {
    // const workflow = new WorkflowService().findById(workflowId);
    const verification = new VerificationService(new WorkflowService()).findById(verificationId) 

    const newIdentityVerification = await prismaClient.verification.update({
      where:{verificationId},
      data: {
        attempts: 1,
        identity_verification: {
          update: {
            results: {
              push: JSON.parse(facetecData),
            },
            startedAt: new Date(),
            retryCount: 0,
            progress: 33.3,
          },
        },
      },
    });

    return newIdentityVerification;
  }
}
export { IdentityVerificationService };
