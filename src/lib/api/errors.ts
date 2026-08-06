export class ApiError extends Error {
  readonly userMessage: string;
  readonly status?: number;

  constructor(userMessage: string, options: { status?: number; cause?: unknown } = {}) {
    super(userMessage);
    this.name = "ApiError";
    this.userMessage = userMessage;
    this.status = options.status;
    if (options.cause !== undefined) this.cause = options.cause;
  }
}
