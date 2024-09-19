import { Priority } from "@prisma/client";
import prismaClient from "../../prisma";

interface CreateIdentityVerificationProps {
    status: string
    results: string[]
    progress: number
    priority: Priority
    productId: string
}

class CreateCreditScoreService{
    async execute({status, results, progress, priority, productId}: CreateIdentityVerificationProps) {
        const newCreditScore = await prismaClient.credit_Score.create({
            data:{
                status, results, progress, priority,
                product:{
                    connect: {id: productId}
                }
            }
        })
        return newCreditScore
    }
}

export { CreateCreditScoreService }