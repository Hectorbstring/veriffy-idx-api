import prismaClient from "../../database";
import { DeceasedApiProps } from "./DeceasedApiInterface";

class DeceasedApiService {
    async create({ status, results, progress, priority, productId }: DeceasedApiProps) {
        const newDeceasedApiService = await prismaClient.deceased_Api.create({
            data: {
                status, results, progress, priority,
                product: {
                    connect: { id: productId }
                }
            }
        })
        return newDeceasedApiService
    }
}
export { DeceasedApiService }