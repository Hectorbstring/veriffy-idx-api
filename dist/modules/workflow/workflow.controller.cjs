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

// src/modules/workflow/workflow.controller.ts
var workflow_controller_exports = {};
__export(workflow_controller_exports, {
  WorkflowController: () => WorkflowController
});
module.exports = __toCommonJS(workflow_controller_exports);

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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  WorkflowController
});
