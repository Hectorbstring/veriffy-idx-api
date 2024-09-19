import { FastifyRequest, FastifyReply } from "fastify";
import { Priority } from "@prisma/client";
import { CreateCreditScoreService } from "../../services/productService/CreateCreditScoreService";

class CreateCreditScoreController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const { status, results, progress, priority, productId } = request.body as {
            status: string, results: string[], progress: number, priority: Priority, productId: string
        }
        const creditScoreService = new CreateCreditScoreService()
        const creditScore = await creditScoreService.execute({
            status, results, progress, priority, productId
        })
        reply.send(creditScore)
    }
}

export { CreateCreditScoreController }