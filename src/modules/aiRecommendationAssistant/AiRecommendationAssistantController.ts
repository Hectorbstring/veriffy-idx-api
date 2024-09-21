import { FastifyRequest, FastifyReply } from 'fastify'
import { AiRecommendationAssisantService } from './AiRecommendationAssistant';

class AiRecommendationAssisantController {
    async create(request: FastifyRequest, reply: FastifyReply) {
        const { status, results, progress, priority, productId } = request.body as {
            status: string, results: string[], progress: number, priority: string, productId: string
        }
        const aiRecommendationAssistantService = new AiRecommendationAssisantService()
        const aiRecommendationAssistant = await aiRecommendationAssistantService.create({
            status, results, progress, priority, productId
        })
        reply.send(aiRecommendationAssistant)
    }
}
export { AiRecommendationAssisantController }