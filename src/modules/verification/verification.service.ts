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
import logger from "../../utils/logger";

interface VerificationFilterProps {
  workflowId: string;
  thirdPartyReference: string;
  isComplete?: boolean;
  hasError?: boolean;
  initiatedBy?: string; 
  priority?: string;
  dueDate?: string;
}

class VerificationService {
  constructor(private readonly workflowService: WorkflowService) {}

  async generateVerification(data: any) {
    try {
      const today = new Date();
      const threeDaysLater = new Date(today);
      threeDaysLater.setDate(today.getDate() + 3);

      // Check if workflow exists and belongs to the tenant
      const workflow = await prisma.workflow.findFirst({
        where: {
          id: data.workflowId,
          tenantId: data.tenantId
        }
      });

      if (!workflow) {
        throw new Error("Workflow doesn't exist in your tenant");
      }

      const newVerification = await prisma.verification.create({
        data: {
          workflowId: data.workflowId,
          isComplete: false,
          hasError: false,
          thirdPartyReference: data.thirdPartyReference,
          errorDetails: null, // Use null instead of "null"
          priority: data.priority || "Low", // Use provided priority or default
          dueDate: data.dueDate || threeDaysLater, // Use provided dueDate or default
          initiatedBy: data.initiatedBy || "Verify_idx",
          
        },
      });

      // First, get the workflow to access its identityVerificationStep

// Check if identity verification steps exist and create the record
if (workflow.identityVerificationSteps && workflow.identityVerificationSteps.length > 0) {
  await prisma.identity_Verification.create({
    data: {
      status: "Pending",
      steps: workflow.identityVerificationSteps, // Use steps directly from workflow
      results: [],
      startedAt: new Date(),
      retryCount: 0,
      progress: 0,
      priority: "High",
      verificationId: newVerification.verificationId,
    },
  });
}

      return { verificationId: newVerification.verificationId };
    } catch (err: any) {
      // More specific error handling
      if (err.code === 'P2002') {
        throw new Error("Verification constraint violation - duplicate entry");
      } else if (err.code === 'P2003') {
        throw new Error("Foreign key constraint failed - workflow may not exist");
      }
      throw new Error(`Verification ID could not be generated: ${err.message}`);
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
    const verification = await prisma.verification.findFirst({
      where: {
        verificationId,
        workflow: {
          tenantId: tenantId,
        },
      },
      include: {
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
        comment: true,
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
      // auditTrail: verification.auditTrail,
      // notification: verification.notification,
      initiatedBy: verification.initiatedBy,
      products: {
        // credit_score: verification.credit_score,
        // ai_recommendation_assistant: verification.ai_recommendation_assistant,
        // deceased_api: verification.deceased_api,
        // address_lookup: verification.address_lookup,
        // digital_signature_certificate:
          // verification.digital_signature_certificate,
        // government_database: verification.government_database, 
         // watchlist: verification.watchlist,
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
        credit_score: false,
        ai_recommendation_assistant: true,
        deceased_api: true,
        address_lookup: false,
        digital_signature_certificate: false,
        government_database: true,
        watchlist: false,
        identity_verification: true,
        NuibRequest: true,
        NuitRequest: true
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
      initiatedBy: verification.initiatedBy,
      products: {
        //credit_score: verification.credit_score,
        //ai_recommendation_assistant: verification.ai_recommendation_assistant,
        //deceased_api: verification.deceased_api,
        //address_lookup: verification.address_lookup,
        //digital_signature_certificate:verification.digital_signature_certificate,
        government_database: verification.government_database,
        //watchlist: verification.watchlist,
        identity_verification: verification.identity_verification,
        Nuit: verification.NuitRequest,
        Nuib: verification.NuibRequest,
      },
  
    };
  }

  async listVerificationsPerWorkflow(
  filters: any,
  sortOptions: Record<string, 'asc' | 'desc'> = {}
) {
  try {
    type SortableVerificationFields =
      | 'verificationId'
      | 'workflowId'
      | 'dueDate'
      | 'priority'
      | 'isComplete'
      | 'hasError'
      | 'attempts';

    const validSortFields: Record<SortableVerificationFields, true> = {
      verificationId: true,
      workflowId: true,
      dueDate: true,
      priority: true,
      isComplete: true,
      hasError: true,
      attempts: true
    };

    function isSortableField(field: string): field is SortableVerificationFields {
      return field in validSortFields;
    }

    const prismaOrderBy = Object.entries(sortOptions)
      .filter(([field]) => isSortableField(field))
      .map(([field, direction]) => ({
        [field]: direction
      }));

    if (prismaOrderBy.length === 0) {
      prismaOrderBy.push({ dueDate: 'desc' });
    }

    const verifications = await prisma.verification.findMany({
      where: filters,
      orderBy: prismaOrderBy,
      include: {
        auditTrail: {
          orderBy: { timestamp: 'desc' },
          take: 1,
          select: { to: true },
        },
        identity_verification: {
          select: {
            status: true,
            results: true,
          },
        },
      },
    });

    logger.trace('Verifications retrieved from DB', {
      count: verifications.length,
      sort: prismaOrderBy
    });

    return verifications;
  } catch (error) {
    logger.error('Failed to retrieve verifications', {
      error,
      filters,
      sortOptions
    });
    throw new Error('Failed to fetch verifications');
  }
}
}

export { VerificationService };
