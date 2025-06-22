import { FastifyReply, FastifyRequest } from "fastify";
import { verificationSchema } from "./verification.model";
import { VerificationService } from "./verification.service";
import { workflowResults } from "./websocket/verification-pub-sub";

class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  async createVerificationHandler(request: FastifyRequest, reply: FastifyReply, isAuthenticated: any) {
    if (!request.body) {
      return reply.status(400).send({ message: "Body data is required." });
    }

    // Always force context tenantId
    const body = { ...request.body, tenantId: isAuthenticated.tenantId };
    const workflowId = body.workflowId;
    if (!workflowId) {
      return reply.status(400).send({ message: "Missing workflowId in request body." });
    }
    
    try {
      const validatedData = verificationSchema.create.parse(body);

      const verification = await this.verificationService.generateVerification(validatedData);

      workflowResults.publishWorkflow(workflowId, {
        id: workflowId,
        status: "Verification Created.",
        details: `A new Verification has been created.\nverificationId: ${verification.verificationId}`,
        timestamp: new Date(),
      });

      return reply.status(201).send(verification);
    } catch (err: any) {
      // Show zod validation issues if present
      const issues = err.errors || [{ message: err.message }];

      workflowResults.publishWorkflow(workflowId, {
        id: workflowId,
        status: "Verification Failed.",
        details: `Failed to create a new Verification.`,
        timestamp: new Date(),
      });

      return reply.status(400).send({ errors: issues });
    }
  }

  async getVerificationHandler(request: FastifyRequest<{ Body: { workflowId: string; verificationId: string } }>, reply: FastifyReply, isAuthenticated: any) {
    try {
      const { verificationId } = request.body as { verificationId: string };
      const tenantId = isAuthenticated.tenantId;

      if (!verificationId) {
        return reply.status(400).send({ message: "Missing verificationId parameter." });
      }
      const verification = await this.verificationService.findById({ verificationId, tenantId });
      return reply.status(200).send(verification);
    } catch (error) {
      return reply.status(404).send({ message: "Verification was not found!" });
    }
  }

  async getVerificationsHandler(request: FastifyRequest, reply: FastifyReply, isAuthenticated: any) {
    const {
      workflowId,
      thirdPartyReference,
      isComplete,
      initiatedBy,
      hasError,
      priority,
      dueDate,
    } = request.query as any;

    const isCompleteBoolean =
      isComplete === "true" ? true : isComplete === "false" ? false : undefined;
    const hasErrorBoolean =
      hasError === "true" ? true : hasError === "false" ? false : undefined;

    if (!workflowId) {
      return reply.status(400).send({ message: "Missing workflowId query parameter." });
    }

    const verifications = await this.verificationService.listVerificationsPerWorkflow({
      workflowId,
      thirdPartyReference,
      isComplete: isCompleteBoolean,
      initiatedBy,
      hasError: hasErrorBoolean,
      priority,
      dueDate,
    });

    if (!verifications || verifications.length === 0) {
      return reply.status(404).send({ message: "No verifications found for this workflow." });
    }

    return reply.status(200).send(verifications);
  }
}

export { VerificationController };
