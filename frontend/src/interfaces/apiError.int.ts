export interface ApiError {
  status: number | null;
  message: string;
  data?: unknown;
}
