import prismaClient from "../../database";
import { CreditScoreProps } from "./CreditScoreInterface";

class CreditScoreService{
    async create({status, results, progress, priority, productId}: CreditScoreProps) {
        const newCreditScore = await prismaClient.credit_Score.create({
            data:{
                status, results, progress, priority,
                product:{
                    connect: {id: productId}
                }
            }
        })
        return newCreditScore
    }
}
export { CreditScoreService }