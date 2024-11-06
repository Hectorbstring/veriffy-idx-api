import axios, { AxiosResponse } from "axios";
import { FastifyReply, FastifyRequest } from "fastify";
import { LivenessRequestBody } from "./livenessCheck.models";

class LivenessCheckController {

  
  async checkStatus(request: FastifyRequest, reply: FastifyReply) {
    try {
      const response = await axios.get(
        `https://api.facetec.com/api/v3.1/biometrics/status`,
        {
          headers: {
            "X-Device-Key": 'dtjOuSYP3LYx7QdcoD065J83HNErIlN3',
            "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
          },
        }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (err) {
      const error = err as any;
      console.error(
        "Error fetching FaceTec status:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async checkLiveness(
    request: FastifyRequest<{ Body: LivenessRequestBody }>,
  ) {
    const { faceScan, auditTrailImage, lowQualityAuditTrailImage } =
      request.body;

    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json",
    };

    try {
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/liveness-3d`,
        { faceScan, auditTrailImage, lowQualityAuditTrailImage },
        { headers }
      );

      //extrair a resposta
      

      //persistir na nossa bd
      // console.log(response.data);
      return response.data;
    } catch (error: any) {
      // Log and respond with error message
      // server.log.error('Error fetching FaceTec status:', error.response?.data || error.message);
      console.error(error);
      // return reply.status(500).send(error);
      return error;
    }
  }
}

export { LivenessCheckController };
