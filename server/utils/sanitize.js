/**
 * Recursively removes MongoDB operator keys ($...) and dotted keys to prevent NoSQL injection.
 */
const sanitizeObject = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeObject(item));
  }
  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const cleaned = {};
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleaned[key] = sanitizeObject(value[key]);
    }
    return cleaned;
  }
  return value;
};

const escapeRegex = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const pickAllowedFields = (source, allowedFields) => {
  const result = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
};

module.exports = {
  sanitizeObject,
  escapeRegex,
  pickAllowedFields,
};
