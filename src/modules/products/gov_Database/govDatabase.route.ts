import { FastifyRequest, FastifyInstance, FastifyReply } from "fastify";
import {GovernmentDatabaseController} from "./govDatabase.controller";
import { verifyAuth } from "../../../utils/authMiddleware.util";
import { checkPendingNuibs } from "./nuibWatcher";

export async function governmentDatabaseRoutes(fastify: FastifyInstance) {

    const governmentDatabaseController = new GovernmentDatabaseController(
  
  );

fastify.post(
  "/verifications/:verificationId/products/govDB/NUIT",
  async (request: FastifyRequest, reply: FastifyReply) => {
     const authResult = await verifyAuth(request);
    
    if (!authResult.authorized) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult.data || { error: "Authentication failed" });
    }
    return governmentDatabaseController.checkNUIT(request, reply, authResult);
  }
);


  fastify.post(
    "/verifications/:verificationId/products/govDB/NUIB",
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ) => {
      const authResult = await verifyAuth(request);
    
    if (!authResult.authorized) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult.data || { error: "Authentication failed" });
    }
      return governmentDatabaseController.checkNUIB(request, reply, authResult);
    }
  );

  fastify.get(
    "/verifications/:verificationId/products/govDB/NUIB",
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ) => {
      const authResult = await verifyAuth(request);
    
    if (!authResult.authorized) {
      // Send the specific error message from verifyAuth
      return reply.status(401).send(authResult.data || { error: "Authentication failed" });
    }
      const ans = await checkPendingNuibs();
      return reply.send(ans);

    }
  );
}