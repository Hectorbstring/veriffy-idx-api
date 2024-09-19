import { FastifyRequest, FastifyReply, FastifyInstance, FastifyPluginOptions } from "fastify"
import { CreateIdentityVerificationController } from "../controller/productController/CreateIdentityVerificationController"
import { CreateGovernmentDatabaseController } from "../controller/productController/CreateGovernmentDatabaseController"


export async function identityVerificationRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/identity-verification", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateIdentityVerificationController().handle(request,reply)
    })    
}

export async function governmentDatabase(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/government-database", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateGovernmentDatabaseController().handle(request,reply)
    })
}