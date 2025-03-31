import { FastifyInstance } from "fastify";
import { z } from "zod";
import { verificationResults, workflowResults } from "./verification-pub-sub";
import { WorkflowService } from "../../workflow/workflow.service";
import { VerificationController } from "../verification.controller";
import { VerificationService } from "../verification.service";

export async function VerificationResults(app: FastifyInstance) {
  const workflowService = new WorkflowService()
  const verificationService = new VerificationService(workflowService);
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

        verificationResults.subscribeVerification(verificationId, (message) => {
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

  app.get(
    "/api/v1/workflows/:workflowId/results",
    { websocket: true },
    async (connection, request) => {
      const getWorkflowParams = z.object({
        workflowId: z.string(),
      });
      const { workflowId } = getWorkflowParams.parse(request.params);

      console.log(
        `Client connected to WebSocket for workflow: ${workflowId}`
      );

      try {
        const workflowData = await workflowService.findById(
          workflowId
        );

        workflowResults.subscribeWorkflow(workflowId, (message) => {
          console.log(message);
          connection.send(JSON.stringify(message));
        });
        
        if (workflowData) {
          connection.send(JSON.stringify(workflowData));
        } else {
          connection.send(JSON.stringify({ error: "Workflow not found!" }));
        }
      } catch (error) {
        console.error("Error fetching Workflow data:", error);
        connection.close();
      }
    }
  );
}
