const format = (level, message, meta = {}) => {
  const ts = new Date().toISOString()
  return `[${ts}] ${level} ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`
}

export default {
  info(message, meta = {}) {
    console.info(format('INFO', message, meta))
  },
  warn(message, meta = {}) {
    console.warn(format('WARN', message, meta))
  },
  error(message, meta = {}) {
    console.error(format('ERROR', message, meta))
  },
  debug(message, meta = {}) {
    if (process.env.NODE_ENV === 'development') console.debug(format('DEBUG', message, meta))
  }
}
