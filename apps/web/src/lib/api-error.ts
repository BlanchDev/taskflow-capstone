export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string = "API_ERROR",
  ) {
    super(message);

    this.name = "ApiError";
  }
}
