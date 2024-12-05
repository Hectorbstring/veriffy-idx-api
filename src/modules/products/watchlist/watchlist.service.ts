import prismaClient from "../../../database";
import { Priority, Status } from "../../metrics";
import { WorkflowService } from "../../workflow/workflow.service";
import { RefinitivScreeningProps } from "./watchlist.interface";

class WatchlistService {
  private workflowService: WorkflowService = new WorkflowService();
  async create({ workflowId, screeningData }: RefinitivScreeningProps) {
    const workflow = await this.workflowService.findById(workflowId);

    const newWatchlist = await prismaClient.verification.create({
      data: {
        workflowId: workflowId,
        thirdPartyReference: "thirdPartyReference",
        isComplete: true,
        hasError: false,
        errorDetails: "null",
        priority: "High",
        dueDate: new Date(2025, 11, 29),
        watchlist: {
          create: {
            status: Status.Completed,
            priority: Priority.Medium,
            type: "customer_sanction_screening",
            dependsOn: ["identity_verification"],
            progress: 100,
            results: [JSON.parse(JSON.stringify(screeningData))],
          },
        },
      },
    });
    return newWatchlist;
  }
}
export { WatchlistService };
