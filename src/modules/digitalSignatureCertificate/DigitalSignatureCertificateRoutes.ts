import { FastifyRequest, FastifyReply, FastifyInstance} from "fastify"
import { DigitalSignatureCertificateController } from "./DigitalSignatureCertificateController"

export async function DigitalSignatureCertificateRoutes(fastify: FastifyInstance) {
    fastify.post("/digital-signature-certificate", async (request: FastifyRequest, reply: FastifyReply) => {
        return new DigitalSignatureCertificateController().create(request,reply)
    })
}
