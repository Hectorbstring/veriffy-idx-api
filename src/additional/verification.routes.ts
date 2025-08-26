  import fastify, {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { verifyAuth } from "../utils/authMiddleware.util";
  export async function verifyAPIkeyRoute(fastify: FastifyInstance) {
  fastify.post("/apikeys/validate", async (request, reply) => {
  const { success, data, error, details } = await verifyAuth(request);

  if (!success) {
    return reply.status(401).send({ valid: false, error, details });
  }

  return reply.status(200).send({ valid: true, data });
});


}
