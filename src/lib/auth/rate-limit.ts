const attemptsMap = new Map<string, { count: number; resetAt: number }>();

export function checkAuthRateLimit(
  identifier: string,
  maxAttempts = 15,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = attemptsMap.get(identifier);

  if (!entry || now > entry.resetAt) {
    attemptsMap.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
