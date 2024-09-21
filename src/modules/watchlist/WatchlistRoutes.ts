import { WatchlistController } from "./WatchlistController"
import { FastifyRequest, FastifyInstance, FastifyReply } from "fastify"

export async function WatchlistRoutes(fastify: FastifyInstance) {
    fastify.post("/watchlist", async (request: FastifyRequest, reply: FastifyReply) => {
        return new WatchlistController().create(request, reply)
    })
}
