import { AxiosError } from "axios";

export const getErrorMessage = (err: unknown): string => {
  if (err instanceof AxiosError) {
    return err.response?.data?.message || err.message;
  }

  if (err instanceof Error) {
    return err.message;
  }

  return "Something went wrong";
};