import { FastifyInstance } from "fastify"
import { workflowRoutes } from "./workflowRoutes"
import { identityVerificationRoutes } from "./productsRoutes"

export async function routes(fastify: FastifyInstance) {
    fastify.register(workflowRoutes)
    fastify.register(identityVerificationRoutes)
}
