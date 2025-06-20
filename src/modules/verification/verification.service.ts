import { WorkflowService } from "../workflow/workflow.service";
import prisma from "../../database";
import { CreateVerificationRequestBody } from "./verification.model";
import { RequiredProducts, workflowSchema } from "../workflow/workflow.schema";
import { IdentityVerificationService } from "../products/identityVerification/identityVerification.service";
import {
  Message,
  verificationResults,
  workflowResults,
} from "./websocket/verification-pub-sub";

interface VerificationFilterProps {
  workflowId: string;
  thirdPartyReference?: string;
  isComplete?: boolean;
  hasError?: boolean;
  initiatedBy?: string; 
  priority?: string;
  dueDate?: string;
}

class VerificationService {
  constructor(private readonly workflowService: WorkflowService) {}

  async generateVerification(data: CreateVerificationRequestBody) {
    try {
      const workflow = await this.workflowService.findById({
        workflowId: data.workflowId,
        tenantId: data.tenantId,
      });

      if (!workflow) {
        throw new Error("Workflow doesnt exist in your tenant");
      }

      const requiredProducts: RequiredProducts =
        workflow.requiredProducts as RequiredProducts;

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
          priority: "High", // Default priority, can be changed later
          dueDate: threeDaysLater, // 3 days or user assigned
          initiatedBy: "808mafia", //TO-DO must be assocaited to user
        },
      });

      for (const element of requiredProducts) {
        if (
          element.product.includes(
            workflowSchema.products.Enum.identity_verification
          )
        ) {
          let identityVerificationSteps = [];

          for (const service of element.services) {
            identityVerificationSteps.push(service.name);
          }

          await prisma.identity_Verification.create({
            data: {
              status: "Pending",
              steps: identityVerificationSteps,
              results: [],
              startedAt: new Date(),
              retryCount: 0,
              progress: 0,
              priority: "High",
              verificationId: newVerification.verificationId,
            },
          });
        }
      }

      return { verificationId: newVerification.verificationId };
    } catch (err) {
      throw new Error("Verification ID could not be generated.");
    }
  }

  async findById({
    verificationId,
    //workflowId,
    tenantId,
  }: {
    verificationId: string;
   // workflowId: string;
    tenantId: string;
  }) {
    const verification = await prisma.verification.findUnique({
      where: {
        verificationId,
        //workflowId,
        workflow: {
          tenantId: tenantId,
        },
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
      initiatedBy: verification.initiatedBy,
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

  async findByIdOnly({
    verificationId
  }: {
    verificationId: string;
  }) {
    const verification = await prisma.verification.findUnique({
      where: {
        verificationId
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
      initiatedBy: verification.initiatedBy,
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

  async listVerificationsPerWorkflow({
    workflowId,
    thirdPartyReference,
    isComplete,
    hasError,
    initiatedBy,
    priority,
    dueDate,
  }: VerificationFilterProps) {
    let dueDateFilter = undefined;

    if (dueDate) {
      const startOfDay = new Date(dueDate);
      startOfDay.setUTCHours(0, 0, 0, 0);

      const endOfDay = new Date(dueDate);
      endOfDay.setUTCHours(23, 59, 59, 999);

      dueDateFilter = { gte: startOfDay, lte: endOfDay };
    }

    const verifications = await prisma.verification.findMany({
      where: {
        workflowId,
        thirdPartyReference,
        isComplete,
        initiatedBy,
        priority,
        hasError,
        dueDate: dueDateFilter,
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
