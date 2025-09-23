import { WorkflowService } from "../workflow/workflow.service";
import prisma from "../../database";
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

      // Check workflow exists and belongs to tenant
      const workflow = await prisma.workflow.findFirst({
        where: { id: data.workflowId, tenantId: data.tenantId }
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
          errorDetails: null,
          priority: data.priority || "Low",
          dueDate: data.dueDate || threeDaysLater,
          initiatedBy: data.initiatedBy || "Verify_idx",
        },
      });

      if (workflow.identityVerificationSteps?.length) {
        await prisma.identity_Verification.create({
          data: {
            status: "Pending",
            steps: workflow.identityVerificationSteps,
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
      if (err.code === "P2002") throw new Error("Verification constraint violation - duplicate entry");
      if (err.code === "P2003") throw new Error("Foreign key constraint failed - workflow may not exist");
      throw new Error(`Verification ID could not be generated: ${err.message}`);
    }
  }

  async findById({ verificationId, tenantId }: { verificationId: string; tenantId: string; }) {
    const verification = await prisma.verification.findFirst({
      where: { verificationId, workflow: { tenantId } },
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

    if (!verification) throw new Error(`Verification not found`);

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
      userIp: verification.userIp,
      products: {
        identity_verification: verification.identity_verification,
      },
    };
  }

  async findByIdOnly({ verificationId }: { verificationId: string; }) {
    const verification = await prisma.verification.findUnique({
      where: { verificationId },
      include: {
        comment: true,
        auditTrail: true,
        notification: true,
        ai_recommendation_assistant: true,
        deceased_api: true,
        government_database: true,
        identity_verification: true,
        NuibRequest: true,
        NuitRequest: true,
      },
    });

    if (!verification) throw new Error(`Verification not found`);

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
        government_database: verification.government_database,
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
      type SortableVerificationFields = 'verificationId' | 'workflowId' | 'dueDate' | 'priority' | 'isComplete' | 'hasError' | 'attempts';
      const validSortFields: Record<SortableVerificationFields, true> = {
        verificationId: true,
        workflowId: true,
        dueDate: true,
        priority: true,
        isComplete: true,
        hasError: true,
        attempts: true
      };

      const prismaOrderBy = Object.entries(sortOptions)
        .filter(([field]) => field in validSortFields)
        .map(([field, direction]) => ({ [field]: direction }));

      if (!prismaOrderBy.length) prismaOrderBy.push({ dueDate: 'desc' });

      const verifications = await prisma.verification.findMany({
        where: filters,
        orderBy: prismaOrderBy,
        include: {
          auditTrail: { orderBy: { timestamp: 'desc' }, take: 1, select: { to: true } },
          identity_verification: { select: { status: true, results: true } },
        },
      });

      logger.trace('Verifications retrieved', { count: verifications.length, sort: prismaOrderBy });
      return verifications;

    } catch (error) {
      logger.error('Failed to retrieve verifications', { error, filters, sortOptions });
      throw new Error('Failed to fetch verifications');
    }
  }
}

export { VerificationService };
