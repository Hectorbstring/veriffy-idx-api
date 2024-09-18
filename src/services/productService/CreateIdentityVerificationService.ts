import { Priority } from "@prisma/client";
import prismaClient from "../../prisma";

interface CreateIdentityVerificationProps {
    status: string
    steps: string[]
    results: string[]
    startedAt: Date
    retryCount: number
    progress: number
    priority: Priority
    productId: string
}

class CreateIdentityVerificationService {
    async execute({ status, steps, results, startedAt, retryCount, progress, priority, productId }: CreateIdentityVerificationProps) {
        const newIdentityVerification = await prismaClient.identity_Verification.create({
            data: {
                status, steps, results, startedAt, retryCount, progress, priority, 
                product:{
                    connect: {id: productId}
                }
            }
        })
        return newIdentityVerification
    }
}

export { CreateIdentityVerificationService }