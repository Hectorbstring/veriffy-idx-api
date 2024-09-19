import { FastifyRequest, FastifyReply, FastifyInstance, FastifyPluginOptions } from "fastify"
import { CreateIdentityVerificationController } from "../controller/productController/CreateIdentityVerificationController"
import { CreateWatchlistController } from "../controller/productController/CreateWatchListController"


export async function identityVerificationRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/identity-verification", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateIdentityVerificationController().handle(request,reply)
    })
}

export async function watchlistRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/watchlist", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateWatchlistController().handle(request,reply)
    })
}