import { FastifyRequest } from "fastify";

interface FacetecAuthorizationHeaders {
  "X-Device-Key"?: string;
  "X-User-Agent"?: string;
  "Content-Type"?: string;
  "X-FT-IPAddress"?: string;
}

function generateAuthorizationHeaders(
  IPAddress: string,
  userAgent: string
): FacetecAuthorizationHeaders {

  let xUserAgent: string | undefined;

  if (/Android/i.test(userAgent)) {
    xUserAgent = process.env.FACETEC_X_USER_AGENT_ANDROID || "Android-App";
  } else if (/iPhone|iPad|iPod/i.test(userAgent)) {
    xUserAgent = process.env.FACETEC_X_USER_AGENT_IOS || "iOS-App";
  } else if (/Mozilla|Chrome|Safari/i.test(userAgent)) {
    xUserAgent = process.env.FACETEC_X_USER_AGENT_BROWSER || "Web-Browser"
  }

  // Construct the headers
  const authorizationHeaders: FacetecAuthorizationHeaders = {
    "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
    "Content-Type": "application/json",
    "X-FT-IPAddress": IPAddress,
    "X-User-Agent": xUserAgent,
  };

  console.log({authorizationHeaders});

  return authorizationHeaders;
}

export { generateAuthorizationHeaders, FacetecAuthorizationHeaders };
