import { FastifyReply, FastifyRequest } from "fastify";
import { EnrollmentRequestData } from "./enrollment.models";
import axios, { AxiosResponse } from "axios";

class EnrollmentController {

  async enrollUser(
    request: FastifyRequest<{ Body: EnrollmentRequestData }>,
    reply: FastifyReply
  ) {
    const {
      faceScan,
      auditTrailImage,
      lowQualityAuditTrailImage,
      externalDatabaseRefID,
      storeAsFaceVector,
    } = request.body;

    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json",
    };

    try {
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

      console.log(response.data);
      console.log("externalID: " + externalDatabaseRefID);
      return reply.send(response.data);
    } catch (error: any) {
      // Log and respond with error message
      // server.log.error('Error fetching FaceTec status:', error.response?.data || error.message);
      console.error(error);
      return reply.status(500).send(error);
    }
  }

  async getEnrolledUser(
    request: FastifyRequest<{
      Params: { externalDatabaseRefID: string };
      Querystring: { storeAsFaceVector?: boolean };
    }>,
    reply: FastifyReply
  ) {
    const { externalDatabaseRefID } = request.params;

    const { storeAsFaceVector } = request.query;

    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json",
    };

    try {
      const response: AxiosResponse = await axios.get(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d/${externalDatabaseRefID}`,
        { headers, params: { storeAsFaceVector } }
      );

      console.log(response.data);

      //   console.log("externalID: "+ externalDatabaseRefID);
      return reply.send(response.data);
    } catch (error: any) {
      // Log and respond with error message
      // server.log.error('Error fetching FaceTec status:', error.response?.data || error.message);
      console.error(error);
      return reply.status(500).send(error);
    }
  }
}

export { EnrollmentController };
