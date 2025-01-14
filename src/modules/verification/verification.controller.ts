import { FastifyReply, FastifyRequest } from "fastify";
import { verificationSchema } from "./verification.model";
import { VerificationService } from "./verification.service";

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
    } catch (error) {
      return reply
        .status(400)
        .send({ message: "Verification Was not created!" });
    }
  }

  async getVerificationHandler(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { verificationId } = request.params as {verificationId: string};

      const verification = await this.verificationService.findById(verificationId);

      return reply.status(200).send(verification);
    } catch (error) {
      return reply.status(400).send({ message: "Verification Was not found!" });
    }
  }
}

export { VerificationController };
