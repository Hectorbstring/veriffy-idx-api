import prismaClient from "../../../database";
import { WorkflowService } from "../../workflow/workflow.service";
import { IdentityVerificationProps } from "./identityVerification.interface";

class IdentityVerificationService {
  async create({ workflowId, facetecController }: IdentityVerificationProps) {
    const workflow = new WorkflowService().findById(workflowId);

    const newIdentityVerification = await prismaClient.verification.create({
      data: {
        workflowId: workflowId,
        thirdPartyReference: "thirdPartyReference",
        isComplete: false,
        hasError: false,
        errorDetails: "null",
        priority: "High",
        dueDate: new Date(2024, 10, 20),
        identity_verification: {
          create: {
            status: "Pending",
            steps: [],
            results: [facetecController],
            startedAt: new Date(),
            retryCount: 0,
            progress: 50,
            priority: "High",
          },
        },
      },
    });

    return newIdentityVerification;
  }
}
export { IdentityVerificationService };
