import { FastifyReply, FastifyRequest } from "fastify";
import {
  verificationSchema,
} from "./verification.model";
import { VerificationService } from "./verification.service";
import { workflowResults } from "./websocket/verification-pub-sub";

class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  async createVerificationHandler(
    request: FastifyRequest,
    reply: FastifyReply
  ) {
    const body = request.body;
    body.tenantId = request.user.tenantId;
    const workflowId = body.workflowId;

    try {
      if (body === undefined) {
        throw new Error("Body data is required but was not provided.");
      }

      const validatedData = verificationSchema.create.parse(body);

      const verification = await this.verificationService.generateVerification(
        validatedData
      );

      workflowResults.publishWorkflow(workflowId, {
        id: workflowId,
        status: "Verification Created.",
        details: `A new Verification has been created. \nverificationId: ${verification.verificationId}`,
        timestamp: new Date(),
      });

      return reply.status(201).send(verification);
    } catch (err) {
      const error = err as any;

      workflowResults.publishWorkflow(workflowId, {
        id: workflowId,
        status: "Verification Failed.",
        details: `Failed to create a new Verification.`,
        timestamp: new Date(),
      });

      return reply.status(400).send({ message: error.message });
    }
  }

  async getVerificationHandler(
    request: FastifyRequest<{
      Body: {
        workflowId: string;
      };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { verificationId } = request.params as { verificationId: string };
      const tenantId = request.headers["tenant"] as string;
      console.log("This is the verification Id is : " +verificationId + " and tenant Id is: " + request.headers["tenant"]);
      if (!verificationId) {
        return reply
          .status(400)
          .send({ message: "Missing verificationId parameter." });
      }
      const verification = await this.verificationService.findById({
        verificationId,
        tenantId: tenantId,
       // workflowId: request.body.workflowId,
      });

      return reply.status(200).send(verification);
    } catch (error) {
      return reply.status(404).send({ message: "Verification Was not found!" });
    }
  }

  //list of verifications with filters
  async getVerificationsHandler(request: FastifyRequest, reply: FastifyReply) {
    const { workflowId } = request.query as { workflowId?: string };
    const { thirdPartyReference } = request.query as {
      thirdPartyReference?: string;
    };
    const { isComplete } = request.query as { isComplete?: string };
    const { initiatedBy } = request.query as { initiatedBy?: string };
    const { hasError } = request.query as { hasError?: string };
    const { priority } = request.query as { priority?: string };
    const { dueDate } = request.query as { dueDate?: string };
    const isCompleteBoolean =
      isComplete === "true" ? true : isComplete === "false" ? false : undefined;
    const hasErrorBoolean =
      hasError === "true" ? true : hasError === "false" ? false : undefined;

    if (!workflowId) {
      return reply
        .status(400)
        .send({ message: "Missing workflowId query parameter." });
    }

    const verifications =
      await this.verificationService.listVerificationsPerWorkflow({
        workflowId,
        thirdPartyReference,
        isComplete: isCompleteBoolean,
        initiatedBy,
        hasError: hasErrorBoolean,
        priority,
        dueDate,
      });

    if (!verifications || verifications.length === 0) {
      return reply
        .status(404)
        .send({ message: "No verifications found for this workflow." });
    }

    return reply.status(200).send(verifications);
  }
}

export { VerificationController };
