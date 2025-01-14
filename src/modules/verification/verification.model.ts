import * as z from "zod";

const createVerificationSchema = z.object({
  workflowId: z.string({ message: "workdflowId must be a valid UUID" }),

  thirdPartyReference: z.string({
    message: "thirdPartyReference must be a valid id and not empty",
  }),

  // initiatedBy: z.string({ message: "initiatedBy must be a valid user email" }),

  // priority: z.enum(["Low", "Medium", "High", "Critical"], {
  //   message: "priority must be 'Low', 'Medium', 'High' or 'Critical'",
  // }),

  // dueDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
  //   message: "dueDate must be a valid date string",
  // }),
});

export const verificationSchema = { create: createVerificationSchema };

export type CreateVerificationRequestBody = z.infer<typeof createVerificationSchema>
