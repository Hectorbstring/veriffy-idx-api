import { FastifyRequest, FastifyReply, FastifyInstance } from "fastify"
import { DeceasedApiController } from "./DeceasedApiController"

export async function DeceasedApiRoutes(fastify: FastifyInstance) {
    fastify.post("/deceased-api", async (request: FastifyRequest, reply: FastifyReply) => {
        return new DeceasedApiController().create(request, reply)
    })
}