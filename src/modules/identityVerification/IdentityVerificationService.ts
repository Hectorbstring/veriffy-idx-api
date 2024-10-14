import prismaClient from "../../database";
import { IdentityVerificationProps } from "./IdentityVerificationInterface";

class IdentityVerificationService {
    async create({ status, steps, results, startedAt, retryCount, progress, priority, workflowId}: IdentityVerificationProps) {
        const newIdentityVerification = await prismaClient.identity_Verification.create({
            data: {
                status, steps, results, startedAt, retryCount, progress, priority,
                workflow: {
                    connect: { id: workflowId }
                }
            }
        })
        return newIdentityVerification
    }
}
export { IdentityVerificationService }