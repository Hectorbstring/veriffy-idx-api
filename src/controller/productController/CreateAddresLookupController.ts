import { FastifyRequest, FastifyReply } from "fastify";
import { Priority } from "@prisma/client";
import { CreateAddressLookupService } from "../../services/productService/CreateAddresLookupService";

class CreateAddressLookupController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const {status, results, completedAt, progress, priority, productId} = request.body as {
            status: string, results: string[], completedAt: Date, progress: number, priority: Priority, productId: string
        }
        const addressLookupService = new CreateAddressLookupService()
        const addressLookup = await addressLookupService.execute({
            status, results, completedAt, progress, priority, productId
        })
        reply.send(addressLookup)
    }
}

export { CreateAddressLookupController }