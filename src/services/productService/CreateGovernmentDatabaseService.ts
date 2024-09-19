import { Priority } from "@prisma/client";
import prismaClient from "../../prisma";

interface GovernmentDatabaseProps {
    status: string
    checks: string[]
    results: string[]
    progress: number
    priority: Priority
    productId: string
}

class CreateGovernmentDatabaseService {
    async execute({ status, checks, results, progress, priority, productId }: GovernmentDatabaseProps) {
        const newGovernmentDatabaseService = await prismaClient.government_Database.create({
            data: {
                status, checks, results, progress, priority,
                product: {
                    connect: { id: productId }
                }
            }
        })
        return newGovernmentDatabaseService
    }
}
export { CreateGovernmentDatabaseService }