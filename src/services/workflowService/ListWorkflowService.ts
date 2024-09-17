import prismaClient from "../../prisma";

class ListWorkflowService{
    async execute() {
        const workflow = await prismaClient.workflow.findMany()
        return workflow
    }
}


export {ListWorkflowService}