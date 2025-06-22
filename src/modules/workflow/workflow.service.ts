import prisma from "../../database";
import { CreateWorkflowInput } from "./workflow.schema";
import { UpdateWorkflowNameProps } from "./workflow.models";
import { NotFoundException } from "../error/common/exceptions";
import { HttpStatusCode } from "axios";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

class WorkflowService {

  async findAll({ tenantId }: { tenantId: string }) {
    return prisma.workflow.findMany({
      where: { tenantId },
      include: {
        verification: true,
      },
    });
  }
  async renameWorklflow({
    id,
    workflowName,
    tenantId,
  }: UpdateWorkflowNameProps) {
    await this.findById({ workflowId: id, tenantId });

    const updatedWorkflow = await prisma.workflow.update({
      where: { id },
      data: {
        workflowName: workflowName,
      },
    });

    return updatedWorkflow;
  }

  async create(input: CreateWorkflowInput) {
    if (!input.clientId) {
      throw new Error("Client ID and Tenant ID are required.");
    }
    if (!input.tenantId) {
      throw new Error("Client ID and Tenant ID are required.");
    }

    const newWorkflow = await prisma.workflow.create({
      include: { verification: true },
      data: {
        workflowName: input.workflowName,
        apiVersion: process.env.API_VERSION || "v1",
        clientId: input.clientId,
        tenantId: input.tenantId,
        requiredProducts: input.requiredProducts,
        tags: input.tags,
      },
    });

    return {
      workflowId: newWorkflow.id,
      workflowName: newWorkflow.workflowName,
      apiVersion: newWorkflow.apiVersion,
      createdAt: newWorkflow.createdAt,
      updatedAt: newWorkflow.updatedAt,
      clientId: newWorkflow.clientId,
      tenantId: newWorkflow.tenantId,
      requiredProducts: newWorkflow.requiredProducts,
      verifications: newWorkflow.verification,
      tags: newWorkflow.tags,
    };
  }

  /*async list() {
    const workflows = await prisma.workflow.findMany({
      include: {
        identity_verification: true,
        watchlist: true,
        government_database: true,
        digital_signature_certificate: true,
        address_lookup: true,
        deceased_api: true,
        credit_score: true,
        ai_recommendation_assistant: true,
        auditTrail: true,
        notification: true,
        comment: true,
      },
    });

    return workflows.map((workflow) => ({
      id: workflow.id,
      workflowName: workflow.workflowName,
      apiVersion: workflow.apiVersion,
      thirdPartyReference: workflow.thirdPartyReference,
      isComplete: workflow.isComplete,
      hasError: workflow.hasError,
      errorDetails: workflow.errorDetails,
      createdAt: workflow.createdAt,
      updatedAt: workflow.updatedAt,
      priority: workflow.priority,
      dueDate: workflow.dueDate,
      initiatedBy: workflow.initiatedBy,
      clientId: workflow.clientId,
      tenantId: workflow.tenantId,
      requiredProducts: workflow.requiredProducts,
      tags: workflow.tags,
      products: {
        identity_verification: workflow.identity_verification
          ? {
              id: workflow.identity_verification.id,
              status: workflow.identity_verification.status,
              steps: workflow.identity_verification.steps,
              startedAt: workflow.identity_verification.startedAt,
              results: workflow.identity_verification.results,
              retryCount: workflow.identity_verification.retryCount,
              progress: workflow.identity_verification.progress,
              priority: workflow.identity_verification.priority,
              workflowId: workflow.identity_verification.workflowId,
            }
          : null,
        watchlist: workflow.watchlist,
        government_database: workflow.government_database,
        digital_signature_certificate: workflow.digital_signature_certificate,
        address_lookup: workflow.address_lookup,
        deceased_api: workflow.deceased_api,
        credit_score: workflow.credit_score,
        ai_recommendation_assistant: workflow.ai_recommendation_assistant,
      },
      auditTrail: workflow.auditTrail,
      notification: workflow.notification,
      comment: workflow.comment,
    }));

    // return workflows;
  }*/

  async findById({
    workflowId,
    tenantId,
  }: {
    workflowId: string;
    tenantId: string;
  }) {

    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId, tenantId },
      include: {
        verification: {
          include: {},
        },
      },
    });

    if (!workflow) {
      throw new NotFoundException(
        HttpStatusCode.NotFound,
        `Workflow with ID ${workflowId} was not found!`
      );
    }

    const transformedVerifications = workflow.verification.map(
      (verification) => ({
        verificationId: verification.verificationId,
      })
    );

    return {
      workflowId: workflow.id,
      workflowName: workflow.workflowName,
      apiVersion: workflow.apiVersion,
      createdAt: workflow.createdAt,
      updatedAt: workflow.updatedAt,
      clientId: workflow.clientId,
      tenantId: workflow.tenantId,
      requiredProducts: workflow.requiredProducts,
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
      await prisma.workflow.delete({
        where: {
          id: id,
          tenantId: tenantId,
        },
      });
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
