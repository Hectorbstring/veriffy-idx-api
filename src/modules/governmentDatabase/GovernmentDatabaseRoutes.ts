import { FastifyRequest, FastifyReply, FastifyInstance} from "fastify"
import { GovernmentDatabaseController } from "./GovernmentDatabaseController"

export async function GovernmentDatabaseRoutes(fastify: FastifyInstance) {
    fastify.post("/government-database", async (request: FastifyRequest, reply: FastifyReply) => {
        return new GovernmentDatabaseController().create(request,reply)
    })
}
