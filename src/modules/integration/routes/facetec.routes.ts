import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { verifyAuth } from "../../../utils/authMiddleware.util";
import dotenv from "dotenv";
dotenv.config();

export default async function facetecRoute(app: FastifyInstance) {
  app.get("/biometrics/facescankey", async (request: FastifyRequest, reply: FastifyReply) => {
      const isAuthenticated = await verifyAuth(request);
      
          if (!isAuthenticated) {
            return reply.status(401).send({ error: "Authentication failed" });
          }
    const facescanKey = process.env.FACESCAN_PUBLIC_KEY;

    if (!facescanKey) {
      return reply.code(500).send({ error: "Facescan key not configured" });
    }

    return {
      facescanpublickey: facescanKey,
    };
  });

    app.get("/biometrics/mobile/productionkey", async (request: FastifyRequest, reply: FastifyReply) => {
      const isAuthenticated = await verifyAuth(request);
      
          if (!isAuthenticated) {
            return reply.status(401).send({ error: "Authentication failed" });
          }
  
    const sdkKey = process.env.SDK_PRODUCTION_KEY_MOBILE;

    if (!sdkKey) {
      return reply.code(500).send({ error: "Production key not configured." });
    }

    return {
      sdkproductionkey: sdkKey,
    };
  });

     app.get("/biometrics/web/productionkey", async (request: FastifyRequest, reply: FastifyReply) => {
      const isAuthenticated = await verifyAuth(request);
      
          if (!isAuthenticated) {
            return reply.status(401).send({ error: "Authentication failed" });
          }
  
    const sdkKey = process.env.SDK_PRODUCTION_KEY_WEB;

    if (!sdkKey) {
      return reply.code(500).send({ error: "Production key not configured." });
    }

    return {
      sdkproductionkey: sdkKey,
    };
  });
}
