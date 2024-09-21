import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify"
import { AiRecommendationAssisantController } from "./AiRecommendationAssistantController"

export async function AiRecommendationAssistantRoutes(fastify: FastifyInstance) {
    fastify.post("/ai-recommendation-assistant", async (request: FastifyRequest, reply: FastifyReply) => {
        return new AiRecommendationAssisantController().create(request,reply)
    })
}