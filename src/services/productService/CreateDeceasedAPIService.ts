import { Priority } from "@prisma/client";
import prismaClient from "../../prisma";
      
interface DeceasedAPIProps {
    status: string
    results: string[]
    progress: number
    priority: Priority
    productId: string
}

class CreateDeceasedAPIService {
    async execute({ status, results , progress, priority, productId }: DeceasedAPIProps) {
        const newDeceasedAPItService = await prismaClient.deceased_Api.create({
            data: {
                status, results, progress, priority,
                product: {
                    connect: { id: productId }
                }
            }
        })
        return newDeceasedAPItService
    }
}
export { CreateDeceasedAPIService }