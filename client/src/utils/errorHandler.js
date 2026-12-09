/**
 * Utility functions for centralizing API error parsing and form field mapping
 */

/**
 * Extracts a user-friendly error message from Axios error response or network failure.
 * @param {Error} err
 * @param {string} fallback
 * @returns {string}
 */
export const getErrorMessage = (err, fallback = 'An unexpected error occurred. Please try again.') => {
  if (!err) return fallback;
  if (err.response?.data?.message) return err.response.data.message;
  if (err.message) return err.message;
  return fallback;
};

/**
 * Maps server-side Zod or Mongoose validation errors onto React Hook Form fields.
 * @param {Error} err - Axios error
 * @param {Function} setError - React Hook Form setError function
 */
export const applyServerFieldErrors = (err, setError) => {
  if (!err || typeof setError !== 'function') return;

  const errors = err.response?.data?.errors;
  if (Array.isArray(errors)) {
    errors.forEach((item) => {
      // Zod errors: { path: ['fieldName'], message: '...' }
      const fieldName = Array.isArray(item.path) ? item.path[0] : item.path || item.field;
      if (fieldName) {
        setError(fieldName, {
          type: 'server',
          message: item.message
        });
      }
    });
  }
};
