  import fastify, {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { verifyAuth } from "../utils/authMiddleware.util";
  export async function verifyAPIkeyRoute(fastify: FastifyInstance) {
  fastify.post("/apikeys/validate", async (request, reply) => {
  request.headers["apikey"] = request.headers["x-api-key"] || request.headers["apikey"];
  request.headers["tenantId"] = request.headers["tenant"] || request.headers["tenantid"] || request.headers["tenantId"];

  const { success, data, error, details } = await verifyAuth(request);

  if (!success) {
    return reply.status(401).send({ error, details });
  }

  return reply.status(200).send({ message: "Authorized", data });
});

}
