"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/modules/workflow/workflow.route.ts
var workflow_route_exports = {};
__export(workflow_route_exports, {
  WorkflowRoutes: () => WorkflowRoutes
});
module.exports = __toCommonJS(workflow_route_exports);

// src/modules/workflow/workflow.schema.ts
var z = __toESM(require("zod"), 1);
var RequiredProduct = z.enum([
  "address_lookup",
  "ai_recommendation_assistant",
  "credit_score",
  "deceased_api",
  "digital_signature_certificate",
  "governemnt_database",
  "identity_verification",
  "watchlist"
]);
var createWorkflowSchema = z.object({
  workflowName: z.string({
    message: "Name is required and must be a string"
  }).min(1, { message: "workflowName cannot be empty" }).regex(/^[a-zA-Z0-9]+$/, {
    message: "workflowName can only contain letters and numbers (no spaces or symbols)"
  }),
  // thirdPartyReference: z.string({
  //   message: "thirdPartyReference is required and must be a string Object id",
  // }),
  priority: z.enum(["Low", "Medium", "High"], {
    message: "Priority must be one of 'Low', 'Medium', or 'High'"
  }),
  dueDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "dueDate must be a valid date string"
  }),
  initiatedBy: z.string({
    message: "initiatedBy must be a valid UUID"
  }),
  clientId: z.string({
    message: "clientId must be a valid UUID"
  }),
  tenantId: z.string({
    message: "tenantId must be a valid UUID"
  }),
  requiredProducts: z.array(RequiredProduct).refine(
    (products) => {
      const uniqueProducts = new Set(products);
      return products.length === 0 || uniqueProducts.size === products.length;
    },
    {
      message: "requiredProducts cannot contain duplicate values"
    }
  ),
  tags: z.array(
    z.string({
      message: "Each product in tags must be a string"
    })
  )
});
var createWorkflow = z.object({
  apiVersion: z.string({
    message: "apiVersion is required and must be a string"
  }),
  isComplete: z.boolean({
    message: "isComplete must be a boolean value"
  }),
  hasError: z.boolean({
    message: "hasError must be a boolean value"
  }),
  errorDetails: z.string({
    message: "errorDetails must be string"
  }),
  createdAt: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "createdAt must be a valid date string"
  }),
  updatedAt: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "updatedAt must be a valid date string"
  })
});
var workflowSchema = {
  create: createWorkflowSchema,
  RequiredProduct
  // read: getWorkflowSchema
};

// src/modules/workflow/workflow.controller.ts
var WorkflowController = class {
  constructor(workflowService) {
    this.workflowService = workflowService;
  }
  async createWorkflowHandler(request, reply) {
    const body = request.body;
    try {
      const validatedData = workflowSchema.create.parse(body);
      const workflow = await this.workflowService.create(validatedData);
      return reply.status(201).send(workflow);
    } catch (error) {
      console.error(error);
      reply.status(400).send({ errors: error });
    }
  }
  /*async listAllWorkflows(reply: FastifyReply) {
      const workflows = await this.workflowService.list();
      reply.send(workflows);
    }
  
    async updateWorkflow(request: FastifyRequest, reply: FastifyReply) {
      const { id } = request.params as { id: string };
  
      try {
        const existingWorkflow = await this.workflowService.findById(id);
        console.log(existingWorkflow);
        if (!existingWorkflow) {
          return reply.status(404).send({ "message": "Workflow doesn't exist" });
        }
        
        const {
          workflowName,
          apiVersion,
          thirdPartyReference,
          isComplete,
          hasError,
          errorDetails,
          priority: Priority,
          dueDate,
          initiatedBy,
          clientId,
          tenantId,
          requiredProducts,
          tags,
          product,
          auditTrail,
          notification,
          comment,
        } = request.body as WorkflowProps;
  
        const updatedWorkflow = new Workflow({
          workflowName,
          apiVersion,
          thirdPartyReference,
          isComplete,
          hasError,
          errorDetails,
          createdAt: existingWorkflow.createdAt,
          updatedAt: new Date(), 
          priority: Priority,
          dueDate,
          initiatedBy,
          clientId,
          tenantId,
          requiredProducts,
          tags,
          product,
          auditTrail,
          notification,
          comment,
        });
  
        await this.workflowService.update(id, updatedWorkflow);
  
        reply.status(204).send(updatedWorkflow);
      } catch (error) {
        reply.status(400).send({ "message": "something happened" });
      }
    }*/
  async getWorkflow(request, reply) {
    const { id } = request.params;
    try {
      const workflow = await this.workflowService.findById(id);
      reply.send(workflow);
    } catch (error) {
      reply.status(404).send({ error });
    }
  }
  async deleteWorkflow(request, reply) {
    const { id } = request.params;
    const workflow = await this.workflowService.deleteById(id);
    reply.send(workflow);
  }
};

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

// src/modules/workflow/workflow.route.ts
async function WorkflowRoutes(fastify) {
  const workflowService = new WorkflowService(new IdentityVerificationService());
  const workflowController = new WorkflowController(workflowService);
  fastify.post("/workflows", async (request, reply) => {
    return workflowController.createWorkflowHandler(request, reply);
  });
  fastify.get("/workflows/:id", async (request, reply) => {
    return workflowController.getWorkflow(request, reply);
  });
  fastify.get("/", async (request, reply) => {
    return reply.status(200).send({ "message": "Hello world" });
  });
  fastify.delete("/workflows/:id", async (request, reply) => {
    return workflowController.deleteWorkflow(request, reply);
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  WorkflowRoutes
});
