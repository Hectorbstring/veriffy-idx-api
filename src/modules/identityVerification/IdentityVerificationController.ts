import { FastifyRequest, FastifyReply } from "fastify";
import { IdentityVerificationService } from "./IdentityVerificationService";
import { LivenessCheckController } from "../facetec/liveness/livenessCheck.controller";
import { LivenessRequestBody } from "../facetec/liveness/livenessCheck.models";
import { EnrollmentController } from "../facetec/enrollment/enrollment.controller";
import { EnrollmentRequestBody } from "../facetec/enrollment/enrollment.models";
import { PhotoIDMatchRequestBody } from "../facetec/PhotoIDMatch/photoIDMatch.models";
import { PhotoIDMatchController } from "../facetec/PhotoIDMatch/photoIDMatch.controller";
import { WorkflowService } from "../workflow/workflow.service";
import axios, { AxiosResponse } from "axios";

class IdentityVerificationController {
  private identityVerificationService: IdentityVerificationService;
  private livenessCheckController: LivenessCheckController;
  private enrollmentController: EnrollmentController;
  private photoIDMatchController: PhotoIDMatchController;

  constructor(
    identityVerificationService: IdentityVerificationService,
    livenessCheckController: LivenessCheckController,
    enrollmentController: EnrollmentController,
    photoIDMatchController: PhotoIDMatchController
  ) {
    this.identityVerificationService = identityVerificationService;
    this.livenessCheckController = livenessCheckController;
    this.enrollmentController = enrollmentController;
    this.photoIDMatchController = photoIDMatchController;
  }

  async checkLiveness(
    request: FastifyRequest<{ Body: LivenessRequestBody }>,
    reply: FastifyReply
  ) {
    // const facetecController = await this.livenessCheckController.checkLiveness(
    //   request
    // );'

    const { faceScan, auditTrailImage, lowQualityAuditTrailImage } =
      request.body;

    const contentType = request.headers["content-type"];
    const deviceKey = request.headers["x-device-key"];
    const userAgent = request.headers["x-user-agent"];

    //verify deviceKey

    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": userAgent,
      "Content-Type": "application/json",
    };

    try {
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/liveness-3d`,
        { faceScan, auditTrailImage, lowQualityAuditTrailImage },
        { headers }
      );

      //extrair a resposta
      const { workflowId } = request.params as { workflowId: string };

      const facetecController = JSON.stringify(response.data);

      const identityVerification =
        await new IdentityVerificationService().create({
          workflowId,
          facetecController,
        });
      const facetecControllerr = response.data;
      facetecControllerr.verificationId = identityVerification.verificationId;

      console.log("klksodnfiisn llalal");

      return reply.status(200).send(response.data);
    } catch (error: any) {
      console.error(error);
      return reply.status(500).send(error);
    }

    /*console.log( await new WorkflowService().findById(workflowId))

    // Insert the verificationId into the facetecController object
    
    console.log(facetecController);

    return reply.send(facetecController);*/
  }

  async enrollUser(
    request: FastifyRequest<{ Body: EnrollmentRequestBody }>,
    reply: FastifyReply
  ) {
    /*const facetecController = this.enrollmentController.enrollUser(
      request,
      reply
    );*/

    const {
      faceScan,
      auditTrailImage,
      lowQualityAuditTrailImage,
      externalDatabaseRefID,
      storeAsFaceVector,
    } = request.body;

    const contentType = request.headers["content-type"];
    const deviceKey = request.headers["x-device-key"];
    const userAgent = request.headers["x-user-agent"];

    //verify deviceKey

    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": userAgent,
      "Content-Type": "application/json",
    };

    try {
      const { workflowId } = request.params as { workflowId: string };

      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d`,
        {
          faceScan,
          auditTrailImage,
          lowQualityAuditTrailImage,
          externalDatabaseRefID,
          storeAsFaceVector,
        },
        { headers }
      );

      const facetecController = JSON.stringify(response.data);

      const identityVerification =
        await new IdentityVerificationService().create({
          workflowId,
          facetecController,
        });

      const facetecControllerr = response.data;

      facetecControllerr.verificationId = identityVerification.verificationId;

      console.log(response.data);
      return reply.send(response.data);
    } catch (error: any) {
      // Log and respond with error message
      // server.log.error('Error fetching FaceTec status:', error.response?.data || error.message);
      console.error(error);
      return reply.status(500).send(error);
    }
  }

  async matchIDWithThePhoto(
    request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
    reply: FastifyReply
  ) {
    // const facetecController = this.photoIDMatchController.matchIDWithThePhoto(
    //   request,
    //   reply
    // );

    const {
      externalDatabaseRefID,
      idScan,
      idScanBackImage,
      idScanFrontImage,
      minMatchLevel,
    } = request.body;

    const contentType = request.headers["content-type"];
    const deviceKey = request.headers["x-device-key"];
    const userAgent = request.headers["x-user-agent"];

    //verify deviceKey

    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": userAgent,
      "Content-Type": "application/json",
    };

    try {
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/match-3d-2d-idscan`,
        {
          externalDatabaseRefID,
          idScan,
          idScanBackImage,
          idScanFrontImage,
          minMatchLevel,
        },
        { headers }
      );
      const { workflowId } = request.params as { workflowId: string };

      const facetecController = JSON.stringify(response.data);

      const identityVerification =
        await new IdentityVerificationService().create({
          workflowId,
          facetecController,
        });

      const facetecControllerr = response.data;

      facetecControllerr.verificationId = identityVerification.verificationId;

      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.log(error);
      return reply.status(500).send(error);
    }
  }
}
export { IdentityVerificationController };
