import { FastifyReply, FastifyRequest } from "fastify";
import { verificationSchema } from "./verification.model";
import { VerificationService } from "./verification.service";
import { WorkflowService } from "../workflow/workflow.service";

class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  async createVerificationHandler(
    request: FastifyRequest,
    reply: FastifyReply
  ) {
    const body = request.body;

    try {
      if (body === undefined) {
        throw new Error("Body data is required but was not provided.");
      }

      const validatedData = verificationSchema.create.parse(body);

      const verification = await this.verificationService.generateVerification(
        validatedData
      );

      return reply.status(201).send(verification);
    } catch (err) {
      const error = err as any;
      return reply
        .status(400)
        .send({ message: error.message});
    }
  }

  async getVerificationHandler(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { verificationId } = request.params as {verificationId: string};

      const verification = await this.verificationService.findById(verificationId);

      // new WorkflowService().findById(verificationId)

      return reply.status(200).send(verification);
    } catch (error) {
      return reply.status(400).send({ message: "Verification Was not found!" });
    }
  }
}

export { VerificationController };
