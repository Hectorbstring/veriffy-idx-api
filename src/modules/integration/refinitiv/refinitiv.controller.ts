import { FastifyReply, FastifyRequest } from "fastify";
import {
  AuthorizationHeaders,
  generateAuthorizationHeaders,
} from "./refinitive_auth_header_builder";
import axios, { AxiosResponse } from "axios";

const refinitiv_api_key = `${process.env.REFINITIV_API_KEY}`;
const refinitiv_api_secret = `${process.env.REFINITIV_API_SECRET}`;
const refinitiv_base_url = `${process.env.REFINITIV_BASE_URL}`;
const refinitiv_groupId = `${process.env.REFINITIV_GROUPID}`;

class RefinitivController {
  async getGroups(request: FastifyRequest, reply: FastifyReply) {
    const requestURL = `${refinitiv_base_url}/groups`;

    const headersRef: AuthorizationHeaders = generateAuthorizationHeaders(
      refinitiv_api_key,
      refinitiv_api_secret,
      "get",
      requestURL
    );

    try {
      const response: AxiosResponse = await axios.get(requestURL, {
        headers: {
          Authorization: headersRef.Authorization,
          Date: headersRef.Date,
        },
      });

      return reply.status(200).send(response.data);
    } catch (err) {
      const error = err as any;
      console.error(error.response?.data || error.message);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async getGroup(request: FastifyRequest, reply: FastifyReply) {
    const { groupID } = request.params as { groupID: string };

    const requestURL = `${refinitiv_base_url}/groups/${groupID}`;

    const headers = generateAuthorizationHeaders(
      refinitiv_api_key,
      refinitiv_api_secret,
      "get",
      requestURL
    );

    try {
      const response: AxiosResponse = await axios.get(requestURL, {
        headers: {
          Authorization: headers.Authorization,
          Date: headers.Date,
        },
      });

      return reply.status(200).send(response.data);
    } catch (err) {
      const error = err as any;
      console.error(error.response?.data || error.message);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async screeningCases(
    request: FastifyRequest<{
      Body: {
        name: string;
        gender?: string;
        entityType: string;
        placeOfBirth?: string;
        dateOfBirth?: string;
        nationality?: string;
        countryOfBirth?: string;
      };
    }>,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    const body = request.body;

    const requestURL = `${refinitiv_base_url}/cases/screeningRequest`;

    const payload = {
      name: body.name,
      providerTypes: ["WATCHLIST"],
      caseScreeningState: { WATCHLIST: "INITIAL" },
      secondaryFields: [
        { typeId: "SFCT_1", value: body.gender }, //Gender
        { typeId: "SFCT_2", dateTimeValue: body.dateOfBirth }, //Date of birth
        { typeId: "SFCT_3", value: body.countryOfBirth }, //Contry of birth
        { typeId: "SFCT_4", value: body.placeOfBirth }, //place of birth
        { typeId: "SFCT_5", value: body.nationality }, //Nationality
      ],
      nameTransposition: true,
      groupId: refinitiv_groupId,
      entityType: body.entityType,
    };

    const headers: AuthorizationHeaders = generateAuthorizationHeaders(
      refinitiv_api_key,
      refinitiv_api_secret,
      "post",
      requestURL,
      "application/json",
      JSON.stringify(payload)
    );

    try {
      const response: AxiosResponse = await axios.post(requestURL, payload, {
        headers: {
          Authorization: headers.Authorization,
          Date: headers.Date,
          "Content-Type": "application/json",
        },
      });

      return response;
    } catch (err) {
      const error = err as any;
      console.error(error.response?.data || error.message);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async getScreeningDetails(
    request: FastifyRequest<{
      Headers: {
        worldcheckID: string;
      };
    }>,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    
    const { worldcheckID } = request.params as { worldcheckID: string };

    const requestURL = `${refinitiv_base_url}/reference/records/${worldcheckID}`;

    const headers: AuthorizationHeaders = generateAuthorizationHeaders(
      refinitiv_api_key,
      refinitiv_api_secret,
      "get",
      requestURL
    );

    try {
      const response: AxiosResponse = await axios.get(requestURL, {
        headers: {
          Authorization: headers.Authorization,
          Date: headers.Date,
        },
      });
      
      return response;
    } catch (err) {
      const error = err as any;
      console.error(error.response?.data || error.message);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }
}

export { RefinitivController };
