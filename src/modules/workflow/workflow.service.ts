import prisma from "../../database";
import { CreateWorkflowInput, workflowSchema } from "./workflow.schema";
import { Workflow } from "./workflow.models";
import { any } from "zod";
import { IdentityVerificationService } from "../identityVerification/IdentityVerificationService";
import { Priority, Status } from "../metrics";
import { IdentityVerificationProps } from "../identityVerification/IdentityVerificationInterface";

class WorkflowService {
  private identityVerificationService;

  private products;

  constructor(identityVerificationService: IdentityVerificationService) {
    this.identityVerificationService = identityVerificationService;
    this.products = new Map();
  }

  async update(id: string, workflowToUpdate: Workflow) {
    workflowToUpdate.$updatedAt = new Date();

    try {
      const updatedWorkflow = await prisma.workflow.update({
        where: { id },
        data: {
          workflowName: workflowToUpdate.$workflowName,
          apiVersion: workflowToUpdate.$apiVersion,
          thirdPartyReference: workflowToUpdate.$thirdPartyReference,
          isComplete: workflowToUpdate.$isComplete,
          hasError: workflowToUpdate.$hasError,
          errorDetails: workflowToUpdate.$errorDetails,
          priority: workflowToUpdate.$priority,
          updatedAt: undefined,
          dueDate: workflowToUpdate.$dueDate,
          initiatedBy: workflowToUpdate.$initiatedBy,
          clientId: workflowToUpdate.$clientId,
          tenantId: workflowToUpdate.$tenantId,
          requiredProducts: workflowToUpdate.$requiredProducts,
          tags: workflowToUpdate.$tags,
          comment: {
            create: workflowToUpdate.$comment.map((c) => ({
              user: c.user,
              comment: c.comment,
              timestamp: c.timestamp,
            })),
          },
          auditTrail: {
            create: workflowToUpdate.$auditTrail.map((a) => ({
              action: a.action,
              by: a.by,
              timestamp: a.timestamp,
              from: a.from,
              to: a.to,
            })),
          },
          notification: {
            create: workflowToUpdate.$notification.map((n) => ({
              type: n.type,
              sentAt: n.sentAt,
              message: n.message,
            })),
          },
        },
      });
      return updatedWorkflow;
    } catch (error) {
      console.error("Failed to push data:", error);
      throw error;
    }
  }

  async create(input: CreateWorkflowInput) {
    const createNewWorkflow = await prisma.$transaction(async (prisma) => {
      const newWorkflow = await prisma.workflow.create({
        data: {
          workflowName: input.workflowName,
          apiVersion: process.env.API_VERSION || "v1",
          thirdPartyReference: input.thirdPartyReference,
          isComplete: false,
          hasError: false,
          errorDetails: "",
          priority: input.priority,
          updatedAt: undefined,
          dueDate: input.dueDate,
          initiatedBy: input.initiatedBy,
          clientId: input.clientId,
          tenantId: input.tenantId,
          requiredProducts: input.requiredProducts,
          tags: input.tags,
        },
      });

      // const newProduct = await prisma.product.create({
      //   data: { workflowId: newWorkflow.id },
      // });

      if (input.requiredProducts.includes("identity_verification")) {
        const identity = await prisma.identity_Verification.create({
          data: {
            status: "Not_started",
            steps: [], 
            startedAt: new Date(),
            results: [], 
            retryCount: 0,
            progress: 0,
            priority: "Medium",
            workflowId: newWorkflow.id, 
          },
        });

        this.products.set("identity_verification", identity);

        console.log(this.products);
      }

      return { ...newWorkflow, products: this.products };
    });

    return createNewWorkflow;
  }

  async list() {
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
  }

  async findById(id: string) {
    if (!id) {
      throw new Error("Workflow ID must be provided");
    }

    const workflow = await prisma.workflow.findUnique({
      where: {
        id: id,
      },
      include: {
        // product: {
        // include: {
        identity_verification: true,
        watchlist: true,
        government_database: true,
        digital_signature_certificate: true,
        address_lookup: true,
        deceased_api: true,
        credit_score: true,
        ai_recommendation_assistant: true,
        //   },
        // },
        auditTrail: true,
        notification: true,
        comment: true,
      },
    });

    if (!workflow) {
      throw new Error(`Workflow with id ${id} not found`);
    }

    const result = {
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
        identity_verification: workflow.identity_verification,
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
    };
  
    return result;
  }

  async deleteById(id: string) {
    await prisma.workflow.delete({
      where: {
        id: id,
      },
    });
    return { message: "Successfully deleted!" };
  }
}

export { WorkflowService };
