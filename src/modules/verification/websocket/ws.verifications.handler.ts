import fastify, {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { WorkflowService } from "../../workflow/workflow.service";
import { VerificationController } from "../verification.controller";
import { VerificationService } from "../verification.service";
import fastifyWebSockets from "@fastify/websocket";

export async function VerificationWSRoutes(fastify: FastifyInstance) {
  const verificationService = new VerificationService(new WorkflowService());
  const verificationsController = new VerificationController(
    verificationService
  );
  
  fastify.get("/verifications-ws/:verificationId", { websocket: true }, async (connection, req) => {
    // const { verificationId } = req.params as { verificationId: string };
    const verificationId  = "67b87527f585e7d155e81b93";
    console.log(verificationId)

    console.log(`Client connected to WebSocket for verificationId: ${verificationId}`);

    try {
      const verificationData = await verificationService.findById(verificationId);
      
      if (verificationData) {
        connection.send(JSON.stringify(verificationData));
      } else {
        connection.send(JSON.stringify({ error: "Verification not found" }));
      }
    } catch (error) {
      console.error("Error fetching verification data:", error);
      connection.send(JSON.stringify({ error: "Internal Server Error" }));
    }

    connection.on("message", (msg) => {
      console.log(`Received message from client: ${msg.toString()}`);
      connection.send(`Echo: ${msg.toString()}`);
    });

    connection.on("close", () => {
      console.log(`WebSocket closed for verificationId: ${verificationId}`);
    });
  });
}