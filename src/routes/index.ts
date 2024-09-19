import { FastifyInstance } from "fastify"
import { workflowRoutes } from "./workflowRoutes"
import { identityVerificationRoutes } from "./productsRoutes"
import { governmentDatabaseRoutes } from "./productsRoutes"
import { watchlistRoutes } from "./productsRoutes"
import { digitalsignaturecertificateRoutes } from "./productsRoutes"
import { addressLookupRoutes } from "./productsRoutes"

export async function routes(fastify: FastifyInstance) {
    fastify.register(workflowRoutes)
    fastify.register(identityVerificationRoutes)
    fastify.register(governmentDatabaseRoutes)
    fastify.register(watchlistRoutes)
    fastify.register(digitalsignaturecertificateRoutes)
    fastify.register(addressLookupRoutes)
}
