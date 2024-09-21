import { DigitalSignatureCertificateService } from './DigitalSignatureCertificateService';
import { FastifyRequest, FastifyReply } from 'fastify'

class DigitalSignatureCertificateController {
    async create(request: FastifyRequest, reply: FastifyReply) {
        const { status, errorType, errorCode, errorMessage, results, progress, priority, productId } = request.body as {
            status: string, errorType: string, errorCode: string, errorMessage: string, results: string[], progress: number, priority: string, productId: string
        }
        const digitalSignatureCertificateService = new DigitalSignatureCertificateService()
        const digitalSignatureCertificate = await digitalSignatureCertificateService.create({
            status, errorType, errorCode, errorMessage, results, progress, priority, productId
        })
        reply.send(digitalSignatureCertificate)
    }
}
export { DigitalSignatureCertificateController }