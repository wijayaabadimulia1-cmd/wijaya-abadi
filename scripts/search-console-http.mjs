const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const DEFAULT_MAX_ATTEMPTS = 5;
const MAX_RETRY_DELAY_MS = 30_000;

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function getRetryDelay(response, attempt, random) {
  const retryAfter = response.headers.get('retry-after');
  if (retryAfter) {
    const seconds = Number(retryAfter);
    const retryAfterMs = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(retryAfter) - Date.now();
    if (Number.isFinite(retryAfterMs) && retryAfterMs >= 0) {
      return Math.min(MAX_RETRY_DELAY_MS, retryAfterMs);
    }
  }

  const exponentialDelay = Math.min(MAX_RETRY_DELAY_MS, 1000 * 2 ** (attempt - 1));
  return Math.min(MAX_RETRY_DELAY_MS, exponentialDelay + Math.floor(random() * 250));
}

export async function fetchJsonWithRetry(url, options = {}, {
  fetchImpl = fetch,
  sleepImpl = sleep,
  random = Math.random,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  requestLabel = 'Google API request',
} = {}) {
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
    throw new Error('maxAttempts must be a positive integer.');
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    let response;
    let rawBody;
    try {
      response = await fetchImpl(url, options);
      rawBody = await response.text();
    } catch (error) {
      if (attempt === maxAttempts) {
        const failure = new Error(`${requestLabel} failed after ${attempt} attempts: ${error.message}`, { cause: error });
        failure.retryable = false;
        throw failure;
      }

      const exponentialDelay = Math.min(MAX_RETRY_DELAY_MS, 1000 * 2 ** (attempt - 1));
      const delay = Math.min(MAX_RETRY_DELAY_MS, exponentialDelay + Math.floor(random() * 250));
      console.warn(`${requestLabel} network error; retrying in ${delay}ms (attempt ${attempt + 1}/${maxAttempts}).`);
      await sleepImpl(delay);
      continue;
    }

    let body;
    try {
      body = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      body = { message: rawBody };
    }

    if (response.ok) {
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new Error(`${requestLabel} returned invalid JSON.`);
      }
      return { response, body };
    }

    const responseError = `${requestLabel} returned HTTP ${response.status}: ${JSON.stringify(body)}`;
    if (!RETRYABLE_STATUSES.has(response.status) || attempt === maxAttempts) {
      const failure = new Error(attempt === maxAttempts && RETRYABLE_STATUSES.has(response.status)
        ? `${responseError} after ${maxAttempts} attempts.`
        : responseError);
      failure.status = response.status;
      failure.retryable = RETRYABLE_STATUSES.has(response.status);
      throw failure;
    }

    const delay = getRetryDelay(response, attempt, random);
    console.warn(`${responseError}; retrying in ${delay}ms (attempt ${attempt + 1}/${maxAttempts}).`);
    await sleepImpl(delay);
  }

  throw new Error(`${requestLabel} failed without a response.`);
}
