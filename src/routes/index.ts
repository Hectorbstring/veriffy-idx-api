import { FastifyInstance } from "fastify"
import { workflowRoutes } from "./workflowRoutes"
import { identityVerificationRoutes, watchlistRoutes } from "./productsRoutes"

export async function routes(fastify: FastifyInstance) {
    fastify.register(workflowRoutes)
    fastify.register(identityVerificationRoutes)
    fastify.register(watchlistRoutes)
}
