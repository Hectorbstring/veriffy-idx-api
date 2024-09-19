import { Priority } from "@prisma/client";
import prismaClient from "../../prisma";
      
interface AIRecommendationAssisantProps {
    status: string
    results: string[]
    progress: number
    priority: Priority
    productId: string
}

class CreateAIRecommendationAssisantService {
    async execute({ status, results , progress, priority, productId }: AIRecommendationAssisantProps) {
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
export { CreateAIRecommendationAssisantService }