import { FastifyRequest, FastifyReply, FastifyInstance, FastifyPluginOptions } from "fastify"
import { CreateIdentityVerificationController } from "../controller/productController/CreateIdentityVerificationController"
import { CreateGovernmentDatabaseController } from "../controller/productController/CreateGovernmentDatabaseController"
import { CreateWatchlistController } from "../controller/productController/CreateWatchlistController"

export async function identityVerificationRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/identity-verification", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateIdentityVerificationController().handle(request,reply)
    })    
}

export async function governmentDatabaseRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/government-database", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateGovernmentDatabaseController().handle(request,reply)
    })
}

export async function watchlistRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/watchlist", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateWatchlistController().handle(request,reply)
    })
}