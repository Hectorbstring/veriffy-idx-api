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
    message: "initiatedBy must be a valid string",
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

export const workflowSchema = {
  create: createWorkflowSchema,
  RequiredProduct
};

export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
