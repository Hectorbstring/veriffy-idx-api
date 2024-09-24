// import { buildJsonSchemas } from "fastify-zod";
import * as z from "zod";

const createWorkflowSchema = z.object({
    workflowName: z.string({
      message: "Name is required and must be a string"
    }).min(1, { message: "workflowName cannot be empty" })
    .regex(/^[a-zA-Z0-9]+$/, { message: "workflowName can only contain letters and numbers (no spaces or symbols)" }),
  
    apiVersion: z.string({
      message: "apiVersion is required and must be a string"
    }),
  
    thirdPartyReference: z.string({
      message: "thirdPartyReference is required and must be a string Object id"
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
    }),
  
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
  
    requiredProducts: z.array(z.string({
      message: "Each product in requiredProducts must be a string"
    })).nonempty({
      message: "requiredProducts cannot be empty"
    })
  });

  // const getWorkflowSchema = z.object({
  //   id: z.string(),
  //   ...createWorkflowSchema
  // })

//   export const { schemas: , $ref } = buildJsonSchemas({
//     createWorkflowSchema,
//     getWorkflowSchema,
// });

// .refine((data) => {
//     const createdAt = new Date(data.createdAt);
//     const updatedAt = new Date(data.updatedAt);
//     const dueDate = new Date(data.dueDate);
//     return createdAt < updatedAt && updatedAt < dueDate;
//   }, {
//     message: "createdAt must be before updatedAt, and updatedAt must be before dueDate",
//     path: ["createdAt", "updatedAt", "dueDate"], // Applies this error to the relevant fields
//   });
  

export const workflowSchema = {
  create: createWorkflowSchema,
  // read: getWorkflowSchema
};



export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
