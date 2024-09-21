import { FastifyRequest, FastifyReply } from "fastify";
import { AddressLookupService } from "./AddressLookupService";

class AddressLookupController {
    async create(request: FastifyRequest, reply: FastifyReply) {
        const { status, results, completedAt, progress, priority, productId } = request.body as {
            status: string, results: string[], completedAt: Date, progress: number, priority: string, productId: string
        }
        const addressLookupService = new AddressLookupService()
        const addressLookup = await addressLookupService.create({
            status, results, completedAt, progress, priority, productId
        })
        reply.send(addressLookup)
    }
}
export { AddressLookupController }