import prisma from "../../database";
import { NotFoundException } from "../error/common/exceptions";
import { HttpStatusCode } from "axios";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

function maskSensitive(obj: any) {
  if (!obj) return obj;
  const copy = { ...obj };
  if (copy.clientId) copy.clientId = "***masked***";
  if (copy.tenantId) copy.tenantId = "***masked***";
  if (copy.requiredProducts) copy.requiredProducts = copy.requiredProducts.map(() => "***masked***");
  return copy;
}

class WorkflowService {

  async findAll({ tenantId }: { tenantId: string }) {
    return prisma.workflow.findMany({
      where: { tenantId },
      include: {
        verifications: true,
      },
    });
  }

  async updateWorkflow({
    id,
    tenantId,
    workflowName,
    clientId,
    requiredProducts,
    tags,
    webhookUrl
  }: {
    id: string;
    tenantId: string;
    workflowName?: string;
    clientId?: string;
    requiredProducts?: string[];
    tags?: string[];
    webhookUrl?: string;
  }) {
    const existingWorkflow = await prisma.workflow.findFirst({
      where: { id, tenantId }
    });

    if (!existingWorkflow) {
      throw new Error('Workflow not found');
    }

    const updateData: any = {};
    if (workflowName !== undefined) updateData.workflowName = workflowName;
    if (clientId !== undefined) updateData.clientId = clientId;
    if (requiredProducts !== undefined) updateData.requiredProducts = requiredProducts;
    if (tags !== undefined) updateData.tags = tags;
    if (webhookUrl !== undefined) updateData.webhookUrl = webhookUrl;

    return await prisma.workflow.update({
      where: { id },
      data: updateData,
    });
  }

  async create(input: {
    workflowName: string;
    clientId: string;
    tenantId: string;
    version: string;
    webhookUrl?: string;
    requiredProducts: string[];
    identityVerificationSteps?: string[];
    tags?: string[];
  }) {
    if (!input.clientId || !input.tenantId) {
      throw new Error("Client ID and Tenant ID are required.");
    }

    if (!Array.isArray(input.requiredProducts)) {
      throw new Error("requiredProducts must be an array of strings");
    }

    try {
      const productsForVerification = input.requiredProducts;

      let verificationStatus = 'skipped';
      let verificationMessage = 'Verification not performed';

      try {
        const controller = new AbortController();
        const abortTimer = setTimeout(() => controller.abort(), 5000);
        const verificationResponse = await fetch(
          `${process.env.MIDDLEWARE_BASE_URL}/verify/tenantProducts`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tenantId: input.tenantId,
              required_products: productsForVerification
            }),
            signal: controller.signal,
          }
        );
        clearTimeout(abortTimer);

        if (!verificationResponse.ok) {
          throw new Error(`Verification service error: ${verificationResponse.status}`);
        }

        const verificationResult = await verificationResponse.json();
        
        if (verificationResult?.data) {
          const verifiedProducts = [...new Set(verificationResult.data.verifiedProducts || [])];
          const unverified = productsForVerification.filter(name => !verifiedProducts.includes(name));

          if (unverified.length > 0) {
            verificationStatus = 'unverified';
            verificationMessage = `Unverified products: ${unverified.join(', ')}`;
            return {
              success: false,
              verificationMessage,
              message: "No permission for using those products"
            };
          } else {
            verificationStatus = 'verified';
            verificationMessage = 'All products verified';
          }
        }
      } catch (verificationError) {
        console.error('Product verification warning:', (verificationError as any).message);
        verificationStatus = 'verification_failed';
        verificationMessage = (verificationError as any).message;
        return {
          success: false,
          verificationMessage,
        };
      }

      const newWorkflow = await prisma.workflow.create({
        data: {
          workflowName: input.workflowName,
          tenantId: input.tenantId,
          clientId: input.clientId,
          version: input.version,
          requiredProducts: productsForVerification,
          identityVerificationSteps: input.identityVerificationSteps || undefined,
          tags: input.tags || [],
          webhookUrl: input.webhookUrl,
        },
      });

      return {
        success: true,
        workflowId: newWorkflow.id,
        workflowName: newWorkflow.workflowName,
        version: newWorkflow.version,
        requiredProducts: newWorkflow.requiredProducts,
        identityVerificationSteps: newWorkflow.identityVerificationSteps,
        createdAt: newWorkflow.createdAt,
        verificationStatus,
        verificationMessage
      };

    } catch (error) {
      console.error('Workflow creation failed:', {
        error: (error as any).message,
        input: maskSensitive(input),
      });
      
      throw new Error(`Workflow creation failed: ${(error as any).message}`);
    }
  }

  async findById({
    workflowId,
    tenantId,
  }: {
    workflowId: string;
    tenantId: string;
  }) {
    const workflow = await prisma.workflow.findFirst({
      where: { id: workflowId },
      include: {
        verifications: true,
      },
    });

    if (!workflow) {
      throw new NotFoundException(
        HttpStatusCode.NotFound,
        `Workflow with ID ${workflowId} was not found!`
      );
    }

    const transformedVerifications = (workflow.verifications || []).map((verification: any) => ({
      verificationId: verification.verificationId ?? verification.id,
    }));

    return {
      workflowId: workflow.id,
      workflowName: workflow.workflowName,
      createdAt: workflow.createdAt,
      updatedAt: workflow.updatedAt,
      clientId: "***masked***",
      tenantId: "***masked***",
      requiredProducts: workflow.requiredProducts.map(() => "***masked***"),
      verifications: transformedVerifications,
      tags: workflow.tags,
    };
  }

  async deleteById({
    id,
    tenantId,
  }: {
    id: string;
    tenantId: string;
  }): Promise<{ message: string }> {
    try {
      const existing = await prisma.workflow.findFirst({ where: { id, tenantId } });
      if (!existing) {
        throw new NotFoundException(
          HttpStatusCode.NotFound,
          `Workflow with ID ${id} was not found!`
        );
      }
      await prisma.workflow.delete({ where: { id } });
      return { message: "Successfully deleted!" };
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException(
          HttpStatusCode.NotFound,
          `Workflow with ID ${id} was not found!`
        );
      }

      throw new Error(
        "An unexpected error occurred while deleting the workflow."
      );
    }
  }
}

export { WorkflowService };
