import {FastifyRequest, FastifyReply} from 'fastify'
import { Priority } from "@prisma/client";
import { CreateAIRecommendationAssisantService } from '../../services/productService/CreateAIRecommendationAssisant';

class CreateAIRecommendationAssisantController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const {status, results, progress, priority,productId} = request.body as {
            status: string, results: string[], progress: number, priority: Priority, productId: string
        }
        const aiRecommendationAssistantService = new CreateAIRecommendationAssisantService()

        const aiRecommendationAssistant = await aiRecommendationAssistantService.execute({
            status, results, progress, priority,productId
        })
        reply.send(aiRecommendationAssistant)
    }
}
export { CreateAIRecommendationAssisantController }