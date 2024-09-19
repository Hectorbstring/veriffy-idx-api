import { CreateGovernmentDatabaseService } from "../../services/productService/CreateGovernmentDatabaseService";
import {FastifyRequest, FastifyReply} from 'fastify'
import { Priority } from "@prisma/client";

class CreateGovernmentDatabaseController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const {status, checks, results, progress, priority,productId} = request.body as {
            status: string, checks: string[], results: string[], progress: number, priority: Priority, productId: string
        }
        const governmentDatabaseService = new CreateGovernmentDatabaseService()

        const governmentDatabase = await governmentDatabaseService.execute({
            status, checks, results, progress, priority,productId
        })
        reply.send(governmentDatabase)
    }
}
export { CreateGovernmentDatabaseController }