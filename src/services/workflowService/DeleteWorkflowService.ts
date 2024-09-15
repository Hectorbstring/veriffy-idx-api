import prismaClient from "../../prisma"

interface DeleteWorkflowProps {
    workflowId: string
}

class DeleteWorkflowService {
    async execute({ workflowId }: DeleteWorkflowProps) {
        if (!workflowId) {
            throw new Error("ID Invalido")
        }

        const findworkflow = await prismaClient.workflow.findFirst({
            where: {
                workflowId: workflowId
            }
        })

        if (!findworkflow) {
            throw new Error("Workflow inexistente!")
        }

        await prismaClient.workflow.delete({
            where: {
                workflowId: findworkflow.workflowId
            }
        })
        return { message: "Deletado com sucesso" }
    }
}
export { DeleteWorkflowService }