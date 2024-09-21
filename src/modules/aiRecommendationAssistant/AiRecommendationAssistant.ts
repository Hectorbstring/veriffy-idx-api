import prismaClient from "../../database";
import { AiRecommendationAssisantProps } from "./AiRecommendationAssistantInterface";

class AiRecommendationAssisantService {
    async create({ status, results , progress, priority, productId }: AiRecommendationAssisantProps) {
        const newAIRecomendationAssistantService = await prismaClient.ai_Recommendation_Assistant.create({
            data: {
                status, results, progress, priority,
                product: {
                    connect: { id: productId }
                }
            }
        })
        return newAIRecomendationAssistantService
    }
}
export { AiRecommendationAssisantService }