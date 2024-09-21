import prismaClient from "../../database";
import { IdentityVerificationProps } from "./IdentityVerificationInterface";

class IdentityVerificationService {
    async create({ status, steps, results, startedAt, retryCount, progress, priority, productId }: IdentityVerificationProps) {
        const newIdentityVerification = await prismaClient.identity_Verification.create({
            data: {
                status, steps, results, startedAt, retryCount, progress, priority,
                product: {
                    connect: { id: productId }
                }
            }
        })
        return newIdentityVerification
    }
}
export { IdentityVerificationService }