import prismaClient from "../../../database";
import { MongoClient } from "mongodb";
import logger from "../../../utils/logger";
import axios, { AxiosResponse } from "axios";
import { VerificationService } from "../../verification/verification.service";
import { WorkflowService } from "../../workflow/workflow.service";

export async function saveVerificationResult(thirdPartyReference: string, verificationId: string, x_ip: string) {
  //  const identityVerificationService: IdentityVerificationService,
   try {
      logger.info("Sending request to Biometric API");
      const session = await axios.get(
  `${process.env.FACETEC_SERVICE_URL}/dbservice/${thirdPartyReference}`,
  { headers: { "X-Signature": "minhaassinaturasecreta" } }
);
    
    await updateResults(verificationId, session.data, x_ip);

    logger.info(" Verification result saved successfully!");
  } catch (error) {
    logger.info("Erro saving result:", error);
  } 
}

 async function updateResults(
    verificationId: string,
    data: JSON, x_ip:string
  ) {
    const verification = await new VerificationService(
      new WorkflowService()
    ).findByIdOnly({verificationId});

    let currentResults =
      (verification.products.identity_verification?.results?.[0] as Record<
        string,
        any
      >) || {};

    currentResults = {
      ...currentResults,
      facetec_db_results: { ...data },
    };

    console.log("After Update:", currentResults);

    const newIdentityVerification = await prismaClient.verification.update({
      where: { verificationId },
      data: {
        userIp: x_ip,
        identity_verification: {
          update: {
            results: [currentResults],
          },
        },
      },
    });
    return newIdentityVerification;
  }
  