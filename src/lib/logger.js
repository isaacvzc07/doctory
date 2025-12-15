// Client-side logger utility
const logger = {
  info: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.info('ℹ️', message, meta);
    }
  },
  warn: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️', message, meta);
    }
  },
  error: (message, meta = {}) => {
    console.error('❌', message, meta);
  },
  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug('🐛', message, meta);
    }
  }
};

export { logger };
export default logger;
