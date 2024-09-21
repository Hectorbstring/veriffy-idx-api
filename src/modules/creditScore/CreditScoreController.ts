import { FastifyRequest, FastifyReply } from "fastify";
import { CreditScoreService } from "./CreditScoreService";

class CreditScoreController {
    async create(request: FastifyRequest, reply: FastifyReply) {
        const { status, results, progress, priority, productId } = request.body as {
            status: string, results: string[], progress: number, priority: string, productId: string
        }
        const creditScoreService = new CreditScoreService()
        const creditScore = await creditScoreService.create({
            status, results, progress, priority, productId
        })
        reply.send(creditScore)
    }
}
export { CreditScoreController }