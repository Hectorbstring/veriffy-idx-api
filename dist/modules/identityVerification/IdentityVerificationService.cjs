"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/modules/identityVerification/IdentityVerificationService.ts
var IdentityVerificationService_exports = {};
__export(IdentityVerificationService_exports, {
  IdentityVerificationService: () => IdentityVerificationService
});
module.exports = __toCommonJS(IdentityVerificationService_exports);

// src/database/index.ts
var import_client = require("@prisma/client");
var prismaClient = new import_client.PrismaClient();
var database_default = prismaClient;

// src/modules/workflow/workflow.service.ts
var WorkflowService = class {
  // private identityVerificationService;
  // private products;
  // constructor(identityVerificationService: IdentityVerificationService) {
  //   this.identityVerificationService = identityVerificationService;
  //   this.products = new Map();
  // }
  /*async update(id: string, workflowToUpdate: Workflow) {
      workflowToUpdate.$updatedAt = new Date();
  
      try {
        const updatedWorkflow = await prisma.workflow.update({
          where: { id },
          data: {
            priority: workflowToUpdate.$priority,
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
    }*/
  async create(input) {
    const newWorkflow = await database_default.workflow.create({
      include: { verification: true },
      data: {
        workflowName: input.workflowName,
        apiVersion: process.env.API_VERSION || "1.0.0",
        priority: input.priority,
        initiatedBy: input.initiatedBy,
        clientId: input.clientId,
        tenantId: input.tenantId,
        requiredProducts: input.requiredProducts,
        tags: input.tags
      }
    });
    return {
      workflowId: newWorkflow.id,
      workflowName: newWorkflow.workflowName,
      apiVersion: newWorkflow.apiVersion,
      createdAt: newWorkflow.createdAt,
      updatedAt: newWorkflow.updatedAt,
      priority: newWorkflow.priority,
      initiatedBy: newWorkflow.initiatedBy,
      clientId: newWorkflow.clientId,
      tenantId: newWorkflow.tenantId,
      requiredProducts: newWorkflow.requiredProducts,
      verifications: newWorkflow.verification,
      tags: newWorkflow.tags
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
  async findById(workflowId) {
    const workflow = await database_default.workflow.findUnique({
      where: { id: workflowId },
      include: {
        verification: {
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
            identity_verification: true
          }
        }
      }
    });
    if (!workflow) {
      throw new Error("Workflow not found");
    }
    const transformedVerifications = workflow.verification.map((verification) => ({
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
        digital_signature_certificate: verification.digital_signature_certificate,
        government_database: verification.government_database,
        watchlist: verification.watchlist,
        identity_verification: verification.identity_verification
      }
    }));
    return {
      workflowId: workflow.id,
      workflowName: workflow.workflowName,
      apiVersion: workflow.apiVersion,
      createdAt: workflow.createdAt,
      updatedAt: workflow.updatedAt,
      priority: workflow.priority,
      initiatedBy: workflow.initiatedBy,
      clientId: workflow.clientId,
      tenantId: workflow.tenantId,
      requiredProducts: workflow.requiredProducts,
      verifications: transformedVerifications,
      tags: workflow.tags
    };
  }
  async deleteById(id) {
    await database_default.workflow.delete({
      where: {
        id
      }
    });
    return { message: "Successfully deleted!" };
  }
};

// src/modules/identityVerification/IdentityVerificationService.ts
var IdentityVerificationService = class {
  async create({ workflowId, facetecController }) {
    const workflow = new WorkflowService().findById(workflowId);
    const newIdentityVerification = await database_default.verification.create({
      data: {
        workflowId,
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
            startedAt: /* @__PURE__ */ new Date(),
            retryCount: 0,
            progress: 50,
            priority: "High"
          }
        }
      }
    });
    return newIdentityVerification;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  IdentityVerificationService
});
