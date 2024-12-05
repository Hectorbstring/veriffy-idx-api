import { FastifyReply, FastifyRequest } from "fastify";
import { PhotoIDMatchRequestBody } from "./photoIDMatch.models";
import axios, { AxiosResponse } from "axios";
// import { deviceKey, userAgentHeader, baseURL } from "../../../../config";

// const baseURL = "https://api.facetec.com/api/v3.1/biometrics";
// const deviceKey = "dtjOuSYP3LYx7QdcoD065J83HNErIlN3";
// const userAgentHeader = "FaceTecSDK/3.1";

class PhotoIDMatchController {
  async matchIDWithThePhoto(
    request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
    reply: FastifyReply
  ) {
    const {
      externalDatabaseRefID,
      idScan,
      idScanBackImage,
      idScanFrontImage,
      minMatchLevel,
    } = request.body;

    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Tyoe": "application/json",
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
        {headers}
      );

      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
        console.log(error)
        return reply.status(500).send(error);
    }
  }
}

export { PhotoIDMatchController };
