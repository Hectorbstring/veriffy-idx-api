import * as z from "zod";

const products = z.enum([
  "address_lookup",
  "ai_recommendation_assistant",
  "credit_score",
  "deceased_api",
  "digital_signature",
  "nuit",
  "nuib",
  "identity_verification",
  "watchlist",
]);
const requiredProducts = z.enum([
  "address_lookup",
  "ai_recommendation_assistant",
  "credit_score",
  "deceased_api",
  "digital_signature",
  "nuit",
  "nuib",
  "identity_verification",
  "watchlist",
]);

const renameWorkflowSchema = z.object({
  workflowName: z
    .string({
      message: "Name is required and must be a string",
    })
    .min(1, { message: "workflowName cannot be empty" })
    .regex(/^[a-zA-Z0-9 ]+$/, {
      message:
        "workflowName can only contain letters, spaces and numbers (no symbols)",
    }),
});



const createWorkflowSchema = z.object({
  ...renameWorkflowSchema.shape,

  clientId: z.string({
    message: "clientId must be a valid UUID",
  }).optional(),

  tenantId: z.string({
    message: "tenantId must be a valid UUID",
  }).optional(),

  requiredProducts:z.array(
    z.string({
      message: "Each product in tags must be a string",
    })
  ),

  /*z.array(RequiredProduct).refine(
    (products) => {
      const uniqueProducts = new Set(products);
      return products.length === 0 || uniqueProducts.size === products.length; // Allow empty array or unique products
    },
    {
      message: "requiredProducts cannot contain duplicate values",
    }
  )*/
  tags: z.array(
    z.string({
      message: "Each product in tags must be a string",
    })
  ),
});

export const workflowSchema = {
  create: createWorkflowSchema,
  rename: renameWorkflowSchema,
  requiredProducts,
  products,
};

export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
export type RequiredProducts = z.infer<typeof requiredProducts>;
export type UpdateWorkflowName = z.infer<typeof renameWorkflowSchema>;
