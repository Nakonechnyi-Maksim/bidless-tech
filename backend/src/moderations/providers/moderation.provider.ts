export interface HttpProviderConfig {
  url: string;
  model: string;
  timeout: number;
  temperature: number;
  maxTokens: number;
}

export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeout: number,
): Promise<Response> {
  const controller = new AbortController();

  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(`LLM request timeout after ${timeout}ms`);
    }

    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function readJson(response: Response): Promise<unknown> {
  if (!response.ok) {
    const body = await response.text();

    throw new Error(`LLM HTTP ${response.status}: ${body.slice(0, 500)}`);
  }

  return response.json();
}
