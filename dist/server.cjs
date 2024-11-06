"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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

// src/server.ts
var import_fastify = __toESM(require("fastify"), 1);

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
async function WorkflowRoutes(fastify2) {
  const workflowService = new WorkflowService(new IdentityVerificationService());
  const workflowController = new WorkflowController(workflowService);
  fastify2.post("/workflows", async (request, reply) => {
    return workflowController.createWorkflowHandler(request, reply);
  });
  fastify2.get("/workflows/:id", async (request, reply) => {
    return workflowController.getWorkflow(request, reply);
  });
  fastify2.get("/", async (request, reply) => {
    return reply.status(200).send({ "message": "Hello world" });
  });
  fastify2.delete("/workflows/:id", async (request, reply) => {
    return workflowController.deleteWorkflow(request, reply);
  });
}

// src/modules/identityVerification/IdentityVerificationController.ts
var import_axios = __toESM(require("axios"), 1);
var IdentityVerificationController = class {
  constructor(identityVerificationService, livenessCheckController, enrollmentController, photoIDMatchController) {
    this.identityVerificationService = identityVerificationService;
    this.livenessCheckController = livenessCheckController;
    this.enrollmentController = enrollmentController;
    this.photoIDMatchController = photoIDMatchController;
  }
  async checkLiveness(request, reply) {
    const { faceScan, auditTrailImage, lowQualityAuditTrailImage } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json"
    };
    try {
      const response = await import_axios.default.post(
        `${process.env.FACETEC_BASE_URL}/liveness-3d`,
        { faceScan, auditTrailImage, lowQualityAuditTrailImage },
        { headers }
      );
      const { workflowId } = request.params;
      const facetecController = JSON.stringify(response.data);
      const identityVerification = await new IdentityVerificationService().create({
        workflowId,
        facetecController
      });
      const facetecControllerr = response.data;
      facetecControllerr.verificationId = identityVerification.verificationId;
      console.log("klksodnfiisn llalal");
      return reply.status(200).send(response.data);
    } catch (error) {
      console.error(error);
      return reply.status(500).send(error);
    }
  }
  async enrollUser(request, reply) {
    const {
      faceScan,
      auditTrailImage,
      lowQualityAuditTrailImage,
      externalDatabaseRefID,
      storeAsFaceVector
    } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json"
    };
    try {
      const { workflowId } = request.params;
      const response = await import_axios.default.post(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d`,
        {
          faceScan,
          auditTrailImage,
          lowQualityAuditTrailImage,
          externalDatabaseRefID,
          storeAsFaceVector
        },
        { headers }
      );
      const facetecController = JSON.stringify(response.data);
      const identityVerification = await new IdentityVerificationService().create({
        workflowId,
        facetecController
      });
      const facetecControllerr = response.data;
      facetecControllerr.verificationId = identityVerification.verificationId;
      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.error(error);
      return reply.status(500).send(error);
    }
  }
  async matchIDWithThePhoto(request, reply) {
    const {
      externalDatabaseRefID,
      idScan,
      idScanBackImage,
      idScanFrontImage,
      minMatchLevel
    } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Tyoe": "application/json"
    };
    try {
      const response = await import_axios.default.post(
        `${process.env.FACETEC_BASE_URL}/match-3d-2d-idscan`,
        {
          externalDatabaseRefID,
          idScan,
          idScanBackImage,
          idScanFrontImage,
          minMatchLevel
        },
        { headers }
      );
      const { workflowId } = request.params;
      const facetecController = JSON.stringify(response.data);
      const identityVerification = await new IdentityVerificationService().create({
        workflowId,
        facetecController
      });
      const facetecControllerr = response.data;
      facetecControllerr.verificationId = identityVerification.verificationId;
      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.log(error);
      return reply.status(500).send(error);
    }
  }
};

// src/modules/facetec/liveness/livenessCheck.controller.ts
var import_axios2 = __toESM(require("axios"), 1);
var LivenessCheckController = class {
  async checkStatus(request, reply) {
    try {
      const response = await import_axios2.default.get(
        `https://api.facetec.com/api/v3.1/biometrics/status`,
        {
          headers: {
            "X-Device-Key": "dtjOuSYP3LYx7QdcoD065J83HNErIlN3",
            "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER
          }
        }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (err) {
      const error = err;
      console.error(
        "Error fetching FaceTec status:",
        error.response?.data || error.message
      );
      throw error;
    }
  }
  async checkLiveness(request) {
    const { faceScan, auditTrailImage, lowQualityAuditTrailImage } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json"
    };
    try {
      const response = await import_axios2.default.post(
        `${process.env.FACETEC_BASE_URL}/liveness-3d`,
        { faceScan, auditTrailImage, lowQualityAuditTrailImage },
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error(error);
      return error;
    }
  }
};

// src/modules/facetec/enrollment/enrollment.controller.ts
var import_axios3 = __toESM(require("axios"), 1);
var EnrollmentController = class {
  async enrollUser(request, reply) {
    const {
      faceScan,
      auditTrailImage,
      lowQualityAuditTrailImage,
      externalDatabaseRefID,
      storeAsFaceVector
    } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json"
    };
    try {
      const response = await import_axios3.default.post(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d`,
        {
          faceScan,
          auditTrailImage,
          lowQualityAuditTrailImage,
          externalDatabaseRefID,
          storeAsFaceVector
        },
        { headers }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.error(error);
      return reply.status(500).send(error);
    }
  }
  async getEnrolledUser(request, reply) {
    const { externalDatabaseRefID } = request.params;
    const { storeAsFaceVector } = request.query;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json"
    };
    try {
      const response = await import_axios3.default.get(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d/${externalDatabaseRefID}`,
        { headers, params: { storeAsFaceVector } }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.error(error);
      return reply.status(500).send(error);
    }
  }
};

// src/modules/facetec/PhotoIDMatch/photoIDMatch.controller.ts
var import_axios4 = __toESM(require("axios"), 1);
var PhotoIDMatchController = class {
  async matchIDWithThePhoto(request, reply) {
    const {
      externalDatabaseRefID,
      idScan,
      idScanBackImage,
      idScanFrontImage,
      minMatchLevel
    } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Tyoe": "application/json"
    };
    try {
      const response = await import_axios4.default.post(
        `${process.env.FACETEC_BASE_URL}/match-3d-2d-idscan`,
        {
          externalDatabaseRefID,
          idScan,
          idScanBackImage,
          idScanFrontImage,
          minMatchLevel
        },
        { headers }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.log(error);
      return reply.status(500).send(error);
    }
  }
};

// src/modules/identityVerification/IdentityVerificationRoutes.ts
async function IdentityVerificationRoutes(fastify2) {
  const identityVerificationController = new IdentityVerificationController(
    new IdentityVerificationService(),
    new LivenessCheckController(),
    new EnrollmentController(),
    new PhotoIDMatchController()
  );
  fastify2.get(
    "/workflows/:workflowId/facetec_status",
    async (request, reply) => {
      return new LivenessCheckController().checkStatus(request, reply);
    }
  );
  fastify2.post(
    "/workflows/:workflowId/verifications/products/identity_verification/liveness_check",
    async (request, reply) => {
      return identityVerificationController.checkLiveness(request, reply);
    }
  );
  fastify2.post(
    "/workflows/:workflowId/verifications/products/identity_verification/enrollment",
    async (request, reply) => {
      return identityVerificationController.enrollUser(request, reply);
    }
  );
  fastify2.post(
    "/workflows/:workflowId/verifications/products/identity_verification/photo_id_match",
    async (request, reply) => {
      return identityVerificationController.matchIDWithThePhoto(request, reply);
    }
  );
}

// src/routes/index.ts
async function routes(fastify2) {
  fastify2.register(WorkflowRoutes, { prefix: "/api/v1" });
  fastify2.register(IdentityVerificationRoutes, { prefix: "/api/v1" });
}

// src/server.ts
var import_cors = __toESM(require("@fastify/cors"), 1);
var app = (0, import_fastify.default)({
  bodyLimit: 10485760
});
var start = async () => {
  await app.register(routes);
  await app.register(import_cors.default);
  try {
    await app.listen({
      host: "0.0.0.0",
      port: process.env.PORT ? Number(process.env.PORT) : 3333
    });
    console.log("server running");
  } catch (err) {
    process.exit(1);
  }
};
start();
