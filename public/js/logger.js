import pino from "pino";

const send = (level, logEvent) => {
  if (typeof window !== 'undefined') {
    console.log(`[${level.label}] ${logEvent.messages.join(' ')}`);
  }
};

const logger = pino({
  browser: {
    serialize: true,
    asObject: true,
  },
  transmit: {
    send,
  },
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug'
});

export default logger;
