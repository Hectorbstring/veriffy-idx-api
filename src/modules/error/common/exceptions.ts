export class NotFoundException extends Error {

  
  constructor(statusCode: number, message: string) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}