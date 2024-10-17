import { IdentityVerificationController } from "./IdentityVerificationController"
import { FastifyRequest, FastifyInstance, FastifyReply } from "fastify"

export async function IdentityVerificationRoutes(fastify: FastifyInstance) {
    
    fastify.post("/identity-verification", async (request: FastifyRequest, reply: FastifyReply) => {
        return new IdentityVerificationController().create(request, reply)
    })
}
