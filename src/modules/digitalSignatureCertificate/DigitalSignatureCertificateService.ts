import prismaClient from "../../database";
import { DigitalSignatureCertificateProps } from "./DigitalSignatureCertificateInterface";

class DigitalSignatureCertificateService {
    async create({ status, errorType, errorCode, errorMessage, results , progress, priority, productId }: DigitalSignatureCertificateProps) {
        const newDigitalSignatureCertificateService = await prismaClient.digital_Signature_Certificate.create({
            data: {
                status, errorType, errorCode, errorMessage, results, progress, priority,
                product: {
                    connect: { id: productId }
                }
            }
        })
        return newDigitalSignatureCertificateService
    }
}
export { DigitalSignatureCertificateService }