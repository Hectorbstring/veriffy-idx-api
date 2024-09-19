import { CreateDigitalSignatureCertificateService } from '../../services/productService/CreateDigitalSignatureCertificateService';
import {FastifyRequest, FastifyReply} from 'fastify'
import { Priority } from "@prisma/client";

class CreateDigitalSignatureCertificateController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const {status, errorType, errorCode, errorMessage, results, progress, priority,productId} = request.body as {
            status: string, errorType: string ,errorCode: string , errorMessage: string, results: string[], progress: number, priority: Priority, productId: string
        }
        const digitalSignatureCertificateService = new CreateDigitalSignatureCertificateService()

        const digitalSignatureCertificate = await digitalSignatureCertificateService.execute({
            status, errorType, errorCode, errorMessage , results, progress, priority,productId
        })
        reply.send(digitalSignatureCertificate)
    }
}
export { CreateDigitalSignatureCertificateController }