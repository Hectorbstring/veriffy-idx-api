import { WorkflowService } from "../workflow/workflow.service";
import prisma from "../../database";
import { CreateVerificationRequestBody } from "./verification.model";

class VerificationService {
  constructor(private readonly workflowService: WorkflowService) {}

  async generateVerification(data: CreateVerificationRequestBody) {
    try {
      const workflow = await this.workflowService.findById(data.workflowId);

      const today = new Date();
      const threeDaysLater = new Date(today);
      threeDaysLater.setDate(today.getDate() + 3);

      const newVerification = await prisma.verification.create({
        data: {
          workflowId: data.workflowId,
          thirdPartyReference: data.thirdPartyReference,
          isComplete: false,
          hasError: false,
          errorDetails: "null",
          priority: "High",
          dueDate: threeDaysLater,
          initiatedBy: "niwnvioewnoi",
          identity_verification: {
            create: {
              status: "Pending",
              steps: ["idscanOnly"],
              results: [],
              startedAt: new Date(),
              retryCount: 0,
              progress: 0,
              priority: "High",
            },
          },
        },
      });
      return { verificationId: newVerification.verificationId };
    } catch (err) {
      throw new Error("Verification ID could not be generated.");
    }
  }

  async findById(verificationId: string) {
    const verification = await prisma.verification.findUnique({
      where: { verificationId },
      include: {
        comment: true,
        auditTrail: true,
        notification: true,
        credit_score: true,
        ai_recommendation_assistant: true,
        deceased_api: true,
        address_lookup: true,
        digital_signature_certificate: true,
        government_database: true,
        watchlist: true,
        identity_verification: true,
      },
    });

    if (!verification) {
      throw new Error(`Verification not found`);
    }

    return {
      verificationId: verification.verificationId,
      workflowId: verification.workflowId,
      thirdPartyReference: verification.thirdPartyReference,
      isComplete: verification.isComplete,
      hasError: verification.hasError,
      errorDetails: verification.errorDetails,
      priority: verification.priority,
      dueDate: verification.dueDate,
      comment: verification.comment,
      auditTrail: verification.auditTrail,
      notification: verification.notification,
      products: {
        credit_score: verification.credit_score,
        ai_recommendation_assistant: verification.ai_recommendation_assistant,
        deceased_api: verification.deceased_api,
        address_lookup: verification.address_lookup,
        digital_signature_certificate:
          verification.digital_signature_certificate,
        government_database: verification.government_database,
        watchlist: verification.watchlist,
        identity_verification: verification.identity_verification,
      },
    };
  }

  async listVerificationsPerWorkflow(
    workflowId: string,
    thirdPartyReference?: string,
    isComplete?: boolean,
    initiatedBy?: string,
    priority?: string,
    dueDate?: string
  ) {
    
    const verifications = await prisma.verification.findMany({
      where: {
        workflowId,
        thirdPartyReference,
        isComplete,
        initiatedBy,
        priority,
        dueDate,
      },
      include: {
        comment: true,
        auditTrail: true,
        notification: true,
        credit_score: true,
        ai_recommendation_assistant: true,
        deceased_api: true,
        address_lookup: true,
        digital_signature_certificate: true,
        government_database: true,
        watchlist: true,
        identity_verification: true,
      },
    });

    return verifications;
  }
}

export { VerificationService };
