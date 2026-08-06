export async function safeCall<T>(fn: () => Promise<T>, fallback: T, context: string): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error(`[api] ${context} failed, using fallback`, err);
    return fallback;
  }
}
