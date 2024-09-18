import { FastifyRequest, FastifyReply } from "fastify";
import { CreateIdentityVerificationService } from "../../services/productService/CreateIdentityVerificationService";
import { Priority } from "@prisma/client";

class CreateIdentityVerificationController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const { status, steps, results, startedAt, retryCount, progress, priority, productId } = request.body as {
            status: string, steps: string[], results: string[], startedAt: Date, retryCount: number, progress: number, priority: Priority, productId: string
        }

        const identityVerificationService = new CreateIdentityVerificationService()

        const identityVerification = await identityVerificationService.execute({
            status, steps, results, startedAt, retryCount, progress, priority, productId
        })

        reply.send(identityVerification)
    }
}

export { CreateIdentityVerificationController }