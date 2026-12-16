/**
 * Wraps async Express route handlers so thrown errors forward automatically
 * to the centralized errorHandler middleware without repetitive try/catch blocks.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
