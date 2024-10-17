import * as z from "zod";

const RequiredProduct = z.enum([
  "address_lookup",
  "ai_recommendation_assistant",
  "credit_score",
  "deceased_api",
  "digital_signature_certificate",
  "governemnt_database",
  "identity_verification",
  "watchlist",
]);


const createWorkflowSchema = z.object({
  workflowName: z
    .string({
      message: "Name is required and must be a string",
    })
    .min(1, { message: "workflowName cannot be empty" })
    .regex(/^[a-zA-Z0-9]+$/, {
      message:
        "workflowName can only contain letters and numbers (no spaces or symbols)",
    }),

  // thirdPartyReference: z.string({
  //   message: "thirdPartyReference is required and must be a string Object id",
  // }),

  priority: z.enum(["Low", "Medium", "High"], {
    message: "Priority must be one of 'Low', 'Medium', or 'High'",
  }),

  dueDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "dueDate must be a valid date string",
  }),

  initiatedBy: z.string({
    message: "initiatedBy must be a valid UUID",
  }),

  clientId: z.string({
    message: "clientId must be a valid UUID",
  }),

  tenantId: z.string({
    message: "tenantId must be a valid UUID",
  }),
  requiredProducts: z.array(RequiredProduct).refine(
    (products) => {
      const uniqueProducts = new Set(products);
      return products.length === 0 || uniqueProducts.size === products.length; // Allow empty array or unique products
    },
    {
      message: "requiredProducts cannot contain duplicate values",
    }
  ),

  tags: z.array(
    z.string({
      message: "Each product in tags must be a string",
    })
  ),
});

const createWorkflow = z.object({
  apiVersion: z.string({
    message: "apiVersion is required and must be a string",
  }),

  isComplete: z.boolean({
    message: "isComplete must be a boolean value",
  }),

  hasError: z.boolean({
    message: "hasError must be a boolean value",
  }),

  errorDetails: z.string({
    message: "errorDetails must be string",
  }),

  createdAt: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "createdAt must be a valid date string",
  }),

  updatedAt: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "updatedAt must be a valid date string",
  }),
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
  RequiredProduct
  // read: getWorkflowSchema
};

export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
