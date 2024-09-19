import { CreateDigitalSignatureCertificateService } from '../../services/productService/CreateDigitalSignatureCertificateService';
import {FastifyRequest, FastifyReply} from 'fastify'
import { Priority } from "@prisma/client";
import { CreateDeceasedAPIService } from '../../services/productService/CreateDeceasedAPIService';

class CreateDeceasedAPIController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const {status,results, progress, priority,productId} = request.body as {
            status: string, results: string[], progress: number, priority: Priority, productId: string
        }
        const deceasedAPIService = new CreateDeceasedAPIService()

        const digitalSignatureCertificate = await deceasedAPIService.execute({
            status,results, progress, priority,productId
        })
        reply.send(digitalSignatureCertificate)
    }
}
export { CreateDeceasedAPIController }