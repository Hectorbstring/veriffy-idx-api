import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { RefinitivController } from "./refinitiv.controller";

export async function RefinitivRoutes(fastify: FastifyInstance) {
  const refinitivController:RefinitivController = new RefinitivController();

  fastify.get(
    "/groups/:groupID",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return refinitivController.getGroup(request, reply);
    }
  );

  fastify.get(
    "/groups",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return refinitivController.getGroups(request, reply);
    }
  );
}
