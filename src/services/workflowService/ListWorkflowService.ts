import prismaClient from "../../prisma";

class ListWorkflowService{
    async execute() {
        const workflow = await prismaClient.workflow.findMany({
            include:{
                products: true,
            }
        })
        return workflow
    }
}


export {ListWorkflowService}