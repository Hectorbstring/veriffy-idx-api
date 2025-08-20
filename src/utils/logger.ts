import pino from "pino";


// Instead of using pino-pretty transport, use basic pino configuration
const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino/file',
    options: { 
      destination: 1 // stdout
    }
  }
});

export default logger;



