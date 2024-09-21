import { FastifyRequest, FastifyReply } from 'fastify'
import { DeceasedApiService } from './DeceasedApiService';

class DeceasedApiController {
    async create(request: FastifyRequest, reply: FastifyReply) {
        const { status, results, progress, priority, productId } = request.body as {
            status: string, results: string[], progress: number, priority: string, productId: string
        }
        const deceasedApiService = new DeceasedApiService()
        const deceasedApi = await deceasedApiService.create({
            status, results, progress, priority, productId
        })
        reply.send(deceasedApi)
    }
}
export { DeceasedApiController }