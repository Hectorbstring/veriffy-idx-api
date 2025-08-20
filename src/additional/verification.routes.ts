  import fastify, {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { verifyAuth } from "../utils/authMiddleware.util";
  export async function verifyAPIkeyRoute(fastify: FastifyInstance) {
  fastify.post("/apikeys/validate", async (request, reply) => {
    const apikey = request.headers["x-api-key"] || request.headers["apikey"];
    const tenantId = request.headers["tenant"] || request.headers["tenantid"] || request.headers["tenantId"];

    if (!apikey || !tenantId) {
      return reply.status(400).send({ error: "API key and Tenant ID are required." });
    }

    const result = await verifyAuth(request);

    if (!result.authorized) {
      return reply.status(401).send(result.data);
    }

    return reply.status(202).send({ message: "Authorized", middlewareResponse: result.data });
  });
}
