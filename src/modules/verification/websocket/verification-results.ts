import { FastifyInstance } from "fastify";
import { z } from "zod";
import { verificationResults } from "./verification-pub-sub";
import { WorkflowService } from "../../workflow/workflow.service";
import { VerificationController } from "../verification.controller";
import { VerificationService } from "../verification.service";

export async function VerificationResults(app: FastifyInstance) {
  const verificationService = new VerificationService(new WorkflowService());
  const verificationsController = new VerificationController(
    verificationService
  );

  app.get(
    "/api/v1/verifications/:verificationId/results",
    { websocket: true },
    async (connection, request) => {
      const getVerificationParams = z.object({
        verificationId: z.string(),
      });
      const { verificationId } = getVerificationParams.parse(request.params);

      console.log(
        `Client connected to WebSocket for verificationId: ${verificationId}`
      );

      try {
        const verificationData = await verificationService.findById(
          verificationId
        );

        verificationResults.subscribe(verificationId, (message) => {
          console.log(message);
          connection.send(JSON.stringify(message));
        });
        
        if (verificationData) {
          connection.send(JSON.stringify(verificationData));
        } else {
          connection.send(JSON.stringify({ error: "Verification not found" }));
        }
      } catch (error) {
        console.error("Error fetching verification data:", error);
        connection.close();
      }
    }
  );
}
