import { DeleteWorkflowService } from "../../services/workflowService/DeleteWorkflowService"
import { FastifyRequest, FastifyReply } from "fastify"

class DeleteWorkflowController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
     
        const { workflowId } = request.query as { workflowId: string }
     
        const workflowService = new DeleteWorkflowService()
     
        const workflow = await workflowService.execute({ workflowId })
     
        reply.send(workflow)
    }
}

export { DeleteWorkflowController }