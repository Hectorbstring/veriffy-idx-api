import { Priority } from "@prisma/client";
import prismaClient from "../../prisma";

interface DigitalSignatureCertificateProps {
    status: string
    errorType: string
    errorCode: string
    errorMessage: string
    results: string[]
    progress: number
    priority: Priority
    productId: string
}

class CreateDigitalSignatureCertificateService {
    async execute({ status, errorType, errorCode, errorMessage, results , progress, priority, productId }: DigitalSignatureCertificateProps) {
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
export { CreateDigitalSignatureCertificateService }