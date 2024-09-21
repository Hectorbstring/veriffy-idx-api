import prismaClient from "../../database";
import { GovernmentDatabaseProps } from "./GovernmentDatabaseInterface";

class GovernmentDatabaseService {
    async create({ status, checks, results, progress, priority, productId }: GovernmentDatabaseProps) {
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
export { GovernmentDatabaseService }