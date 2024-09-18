import prismaClient from "../../prisma";

class ListWorkflowService{
    async execute() {
        const workflows = await prismaClient.workflow.findMany({
            include:{
                product:{
                    include: {
                        identity_verification: true,
                        watchlist: true,
                        government_database: true,
                        digital_signature_certificate: true,
                        address_lookup: true,
                        deceased_api: true,
                        credit_score: true,
                        ai_recommendation_assistant: true
                    }
                }
            }
        })
        return workflows
    }

    async findWorkflow(WorkflowId: string){
        if (!WorkflowId) {
            throw new Error('Workflow ID must be provided');
        }
        const workflow = await prismaClient.workflow.findUnique({
            where: {
                id: WorkflowId,
            }, include:{
                product:{
                    include:{
                        identity_verification: true
                    }
                }
            }
        })

        return workflow;
    }
}


export {ListWorkflowService}