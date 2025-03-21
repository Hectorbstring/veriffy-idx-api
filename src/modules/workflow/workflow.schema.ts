import * as z from "zod";

/*const RequiredProduct = z.enum([
  "address_lookup",
  "ai_recommendation_assistant",
  "credit_score",
  "deceased_api",
  "digital_signature",
  "governemnt_database",
  "identity_verification",
  "watchlist",
]);*/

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

const requiredProductsSchema = z.array(
  z.object({
    order: z.number(),
    product: z.string(),
    services: z.array(
      z.object({
        name: z.string(),
      })
    ),
  })
);

const createWorkflowSchema = z.object({
  ...renameWorkflowSchema.shape,

  clientId: z.string({
    message: "clientId must be a valid UUID",
  }),

  tenantId: z.string({
    message: "tenantId must be a valid UUID",
  }),

  requiredProducts: requiredProductsSchema,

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
  requiredProducts: requiredProductsSchema,
  // RequiredProduct,
};

export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
export type RequiredProducts = z.infer<typeof requiredProductsSchema>;
export type UpdateWorkflowName = z.infer<typeof renameWorkflowSchema>;
