import { FastifyRequest, FastifyReply } from "fastify";
import { ListWorkflowService } from "../../services/workflowService/ListWorkflowService";

class ListWorkflowController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const listWorkflowService = new ListWorkflowService()
        const workflows = await listWorkflowService.execute()

        reply.send(workflows)
    }
}

export { ListWorkflowController }