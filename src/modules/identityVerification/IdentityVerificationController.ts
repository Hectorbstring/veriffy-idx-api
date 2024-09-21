import { FastifyRequest, FastifyReply } from "fastify";
import { IdentityVerificationService } from "./IdentityVerificationService";

class IdentityVerificationController {
    async create(request: FastifyRequest, reply: FastifyReply) {
        const { status, steps, results, startedAt, retryCount, progress, priority, productId } = request.body as {
            status: string, steps: string[], results: string[], startedAt: Date, retryCount: number, progress: number, priority: string, productId: string
        }
        const identityVerificationService = new IdentityVerificationService()
        const identityVerification = await identityVerificationService.create({
            status, steps, results, startedAt, retryCount, progress, priority, productId
        })
        reply.send(identityVerification)
    }
}
export { IdentityVerificationController }