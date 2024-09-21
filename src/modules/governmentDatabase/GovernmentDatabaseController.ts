import { GovernmentDatabaseService } from "./GovernmentDatabaseService";
import { FastifyRequest, FastifyReply } from 'fastify'

class GovernmentDatabaseController {
    async create(request: FastifyRequest, reply: FastifyReply) {
        const { status, checks, results, progress, priority, productId } = request.body as {
            status: string, checks: string[], results: string[], progress: number, priority: string, productId: string
        }
        const governmentDatabaseService = new GovernmentDatabaseService()
        const governmentDatabase = await governmentDatabaseService.create({
            status, checks, results, progress, priority, productId
        })
        reply.send(governmentDatabase)
    }
}
export { GovernmentDatabaseController }