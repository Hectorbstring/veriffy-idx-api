import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { verifyAuth } from "../../../utils/authMiddleware.util";

export async function encKeyRoutes(fastify: FastifyInstance) {
fastify.get(
    "/encPublicKey",
    async (request: FastifyRequest, reply: FastifyReply) => {
         const isAuthenticated = await verifyAuth(request);
              
                  if (!isAuthenticated) {
                    return reply.status(401).send({ error: "Authentication failed" });
                  }
      return process.env.FACETEC_PUBLIC_KEY?.replace(/\\n/g, "\n");;
    }
  );
}