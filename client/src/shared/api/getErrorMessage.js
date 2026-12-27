// Extracts a readable message from an API (axios) error.
export const getErrorMessage = (err, fallback = "Something went wrong!") => {
  const data = err?.response?.data;
  if (typeof data?.error === "string") return data.error;
  if (typeof data?.message === "string") return data.message;
  return err?.message || fallback;
};
