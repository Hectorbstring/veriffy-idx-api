import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify"
import { CreditScoreController } from "./CreditScoreController"

export async function CreditScoreRoutes(fastify: FastifyInstance) {
    fastify.post("/credit-score", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreditScoreController().create(request,reply)
    })
}