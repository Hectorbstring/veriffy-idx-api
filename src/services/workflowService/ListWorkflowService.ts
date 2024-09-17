import prismaClient from "../../prisma";

class ListWorkflowService{
    async execute() {
        const workflows = await prismaClient.workflow.findMany()
        return workflows
    }

    async findWorkflow(WorkflowId: string){

        if (!WorkflowId) {
            throw new Error('Workflow ID must be provided');
        }

        const workflow = await prismaClient.workflow.findUnique({
            where: {
                id: WorkflowId,
            }
        })

        return workflow;
    }
}


export {ListWorkflowService}