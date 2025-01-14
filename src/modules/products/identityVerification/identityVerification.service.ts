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
        // workflowId: workflowId,
        // thirdPartyReference: "thirdPartyReference",
        // isComplete: false,
        // hasError: false,
        // errorDetails: "null",
        // priority: "High",
        // dueDate: new Date(2024, 10, 20),
        attempts: 1,
        identity_verification: {
          update: {
            // status: "Pending",
            // steps: [],
            results: [JSON.parse(facetecData)],
            startedAt: new Date(),
            retryCount: 0,
            progress: 33.3,
            // priority: "High",
          },
        },
      },
    });

    return newIdentityVerification;
  }
}
export { IdentityVerificationService };
