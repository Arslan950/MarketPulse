export const getApiErrorMessage = (error, fallback = "An unexpected error occurred.") => {
  const validationErrors = error?.response?.data?.errors;
  if (Array.isArray(validationErrors) && validationErrors.length > 0) {
    const firstVal = Object.values(validationErrors[0])[0];
    if (firstVal) return firstVal;
  }

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.request) {
    return "Network error. Please check your connection.";
  }

  return error?.message || fallback;
};