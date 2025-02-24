import * as z from "zod";

const createVerificationSchema = z.object({
  workflowId: z.string({ message: "workdflowId must be a valid UUID" }),

  thirdPartyReference: z.string({
    message: "thirdPartyReference must be a valid id and not empty",
  }),
});

export const verificationSchema = { create: createVerificationSchema };

export type CreateVerificationRequestBody = z.infer<typeof createVerificationSchema>