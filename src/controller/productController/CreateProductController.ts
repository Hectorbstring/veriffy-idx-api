// controllers/CreateProductController.ts

import { FastifyRequest, FastifyReply } from "fastify";
import { CreateProductService } from "../../services/productService/CreateProductService";

class CreateProductController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const {
            name,
            status,
            steps,
            startedAt,
            results,
            retryCount,
            progress,
            priority,
            type,
            errorType,
            errorCode,
            errorMessage,
            dependsOn,
            checks,
            completedAt,
            workflowWorkflowId,
        } = request.body as {
            name: string,
            status: string,
            steps: string[],
            startedAt: Date,
            results: string[],
            retryCount: number,
            progress: number,
            priority: string,
            type: string,
            errorType: string,
            errorCode: string,
            errorMessage: string,
            dependsOn: string,
            checks: string[],
            completedAt: Date,
            workflowWorkflowId: string
        }

        const createProductService = new CreateProductService();

        const product = await createProductService.execute({
            name,
            status,
            steps,
            startedAt,
            results,
            retryCount,
            progress,
            priority,
            type,
            errorType,
            errorCode,
            errorMessage,
            dependsOn,
            checks,
            completedAt,
            workflowWorkflowId,
        });

        return reply.send(product);
    }
}

export { CreateProductController };
