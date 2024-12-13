import axios, { AxiosResponse } from "axios";
import { FastifyRequest, FastifyReply } from "fastify";

const serpro_base_url = `${process.env.SERPRO_BASE_URL}`;
const serpro_trial_auth_header = `${process.env.SERPRO_TRIAL_AUTH_HEADER}`;

class SerproController {
  async getCPF(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    const { ni } = request.params as { ni: string };

    const requestURL = `${serpro_base_url}/cpf/${ni}`;

    console.log(requestURL);

    try {
      const response: AxiosResponse = await axios.get(requestURL, {
        headers: {
          Authorization: serpro_trial_auth_header,
        },
        params: {
          ni: ni,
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

export { SerproController };
