import { FastifyInstance } from "fastify"
import { workflowRoutes } from "./workflowRoutes"
<<<<<<< HEAD
import { identityVerificationRoutes } from "./productsRoutes"
import { governmentDatabase } from "./productsRoutes"
=======
import { identityVerificationRoutes, watchlistRoutes } from "./productsRoutes"
>>>>>>> ca3919c669eeebc4896d4babf2cc633f4451cecb

export async function routes(fastify: FastifyInstance) {
    fastify.register(workflowRoutes)
    fastify.register(identityVerificationRoutes)
<<<<<<< HEAD
    fastify.register(governmentDatabase)
=======
    fastify.register(watchlistRoutes)
>>>>>>> ca3919c669eeebc4896d4babf2cc633f4451cecb
}
