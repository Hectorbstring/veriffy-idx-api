import crypto from 'crypto';

interface AuthorizationHeaders {
  Date: string;
  Authorization: string;
  'Content-Type'?: string;
  'Content-Length'?: number;
}

/**
 * Generates an object that contains authorization headers (Date, Authorization, Content-Type, Content-Length).
 *
 * @param apiKey - User's API key.
 * @param apiSecret - User's API secret key.
 * @param method - HTTP method of a request (e.g., 'get', 'post').
 * @param url - Full form URL (e.g., 'https://www.example.com/resources').
 * @param contentType - (optional) Content type header value (e.g., 'application/json').
 * @param payload - (optional) Object representing content.
 * @returns AuthorizationHeaders - The authorization headers object.
 */
function generateAuthorizationHeaders(
  apiKey: string,
  apiSecret: string,
  method: string,
  url: string,
  contentType?: string,
  payload?: string
): AuthorizationHeaders {
    
  validatePayload(contentType, payload);

  const date = getDate();
  const authorization = generateAuthorizationHeader(apiKey, apiSecret, method, url, contentType, payload, date);
  const authorizationHeaders: AuthorizationHeaders = {
    Date: date,
    Authorization: authorization
  };

  if (payload) {
    authorizationHeaders['Content-Type'] = contentType;
    authorizationHeaders['Content-Length'] = Buffer.byteLength(payload);
  }

  return authorizationHeaders;
}

function validatePayload(contentType?: string, payload?: string): void {
  if (contentType && !contentType.startsWith('application/json')) {
    throw new Error(`Unsupported content type: ${contentType}`);
  }
  if (!payload && contentType) {
    throw new Error('The request payload (body) has not been provided');
  }
  if (payload && !contentType) {
    throw new Error('The content type of request payload (body) has not been provided');
  }
}

function getDate(): string {
  return new Date().toUTCString();
}

function generateAuthorizationHeader(
  apiKey: string,
  apiSecret: string,
  method: string,
  url: string,
  contentType?: string,
  payload?: string,
  date?: string
): string {
  const httpMethod = method.toLowerCase();
  const dataToSign = createDataToSign(httpMethod, url, contentType, payload, date);
  const signature = generateHmacBase(dataToSign, apiSecret);

  return getAuthHeader(signature, apiKey, payload);
}

function createDataToSign(
  method: string,
  url: string,
  contentType?: string,
  payload?: string,
  date?: string
): string {
  const parsedUrl = new URL(url);
  let dataToSign =
    `(request-target): ${method} ${parsedUrl.pathname}\nhost: ${parsedUrl.host}\ndate: ${date}`;
  if (payload) {
    dataToSign += `\ncontent-type: ${contentType}\ncontent-length: ${Buffer.byteLength(payload)}\n${payload}`;
  }

  return dataToSign;
}

function generateHmacBase(dataToSign: string, apiSecret: string): string {
  return crypto.createHmac('sha256', apiSecret).update(dataToSign).digest('base64');
}

function getAuthHeader(signature: string, apiKey: string, payload?: string): string {
  const headers = payload
    ? '(request-target) host date content-type content-length'
    : '(request-target) host date';

  return `Signature keyId="${apiKey}",algorithm="hmac-sha256",headers="${headers}",signature="${signature}"`;
}

export { generateAuthorizationHeaders, AuthorizationHeaders };
