import { Priority } from "@prisma/client";
import prismaClient from "../../prisma";

interface CreateWatchlistProps {
    status: string,
    type: string,
    dependsOn: string[],
    results: string[],
    progress: number,
    priority: Priority,
    productId: string
}

class CreateWatchlistService {
    async execute({ status, type, dependsOn, results, progress, priority, productId }: CreateWatchlistProps) {
        const newWatchlist = await prismaClient.watchlist.create({
            data: {
                status, type, dependsOn, results, progress, priority,
                product:{
                    connect: {id: productId}
                }
            }
        })
        return newWatchlist
    }
}

export { CreateWatchlistService }