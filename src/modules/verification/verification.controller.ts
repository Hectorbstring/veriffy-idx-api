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
      return reply.status(400).send({ message: error.message });
    }
  }

  async getVerificationHandler(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { verificationId } = request.params as { verificationId: string };

      const verification = await this.verificationService.findById(
        verificationId
      );

      // new WorkflowService().findById(verificationId)

      return reply.status(200).send(verification);
    } catch (error) {
      return reply.status(400).send({ message: "Verification Was not found!" });
    }
  }

  /*subscribeToVerification(connection: FastifyWebsocketConnection, verificationId: string) {
    this.verificationService.subscribe(verificationId, connection);
    
    connection.socket.on('close', () => {
      this.verificationService.unsubscribe(verificationId, connection);
    });
  }

  subscribe(verificationId: string, connection: FastifyWebsocketConnection) {
    if (!this.subscribers.has(verificationId)) {
      this.subscribers.set(verificationId, new Set());
    }
    this.subscribers.get(verificationId)?.add(connection);
  }

  unsubscribe(verificationId: string, connection: SocketStream) {
    this.subscribers.get(verificationId)?.delete(connection);
  }

  async notifySubscribers(verificationId: string, data: any) {
    const connections = this.subscribers.get(verificationId);
    
    if (connections) {
      for (const conn of connections) {
        conn.socket.send(JSON.stringify(data));
      }
    }
  }*/
  

  //list of verifications with filters
  async getVerificationsHandler(request: FastifyRequest, reply: FastifyReply) {
    const { workflowId } = request.query as { workflowId?: string };
    const { thirdPartyReference } = request.query as {
      thirdPartyReference?: string;
    };
    const { isComplete } = request.query as { isComplete?: string };
    const { initiatedBy } = request.query as { initiatedBy?: string };
    const { priority } = request.query as { priority?: string };
    const { dueDate } = request.query as { dueDate?: string };
    const isCompleteBoolean = isComplete === "true" ? true : isComplete === "false" ? false : undefined;

    if (!workflowId) {
      return reply
        .status(400)
        .send({ message: "Missing workflowId query parameter." });
    }

    const verifications =
      await this.verificationService.listVerificationsPerWorkflow(
        workflowId,
        thirdPartyReference,
        isCompleteBoolean,
        initiatedBy,
        priority,
        dueDate
      );

    if (!verifications || verifications.length === 0) {
      return reply
        .status(404)
        .send({ message: "No verifications found for this workflow." });
    }

    return reply.status(200).send(verifications);
  }
}

export { VerificationController };
