import prismaClient from "../../database";
import { WatchlistProps } from "./WatchlistInterface";

class WatchlistService {
    async create({ status, type, dependsOn, results, progress, priority, productId }: WatchlistProps) {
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
export { WatchlistService }