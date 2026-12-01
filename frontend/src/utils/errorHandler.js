/**
 * Extracts a user-friendly error message from Axios / Express responses.
 * Handles both `{ message }` and express-validator `{ errors: [{ field, message }] }`.
 */
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;

  const data = error.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((err) => err.message).filter(Boolean).join(". ");
  }

  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }

  if (error.code === "ECONNABORTED") {
    return "Request timed out. Please check your connection and try again.";
  }

  if (!error.response && error.message) {
    return "Unable to reach the BREWLY server. Please ensure the backend is running.";
  }

  return fallback;
}
