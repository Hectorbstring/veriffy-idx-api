import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify"
import { AddressLookupController } from "./AddressLookupController"

export async function AddressLookupRoutes(fastify: FastifyInstance) {
    fastify.post("/address-lookup", async (request: FastifyRequest, reply: FastifyReply) => {
        return new AddressLookupController().create(request,reply)
    })
}