interface RateLimitOptions {
  windowMs: number; // окно в мс
  max: number; // максимум сообщений за окно
}

interface Bucket {
  timestamps: number[];
}

export function createRateLimiter({ windowMs, max }: RateLimitOptions) {
  const buckets = new Map<string, Bucket>();

  return {
    /** Возвращает true, если можно продолжить, иначе false */
    check(key: string): boolean {
      const now = Date.now();
      const bucket = buckets.get(key) ?? { timestamps: [] };

      // удаляем старые записи за пределами окна
      bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

      if (bucket.timestamps.length >= max) {
        buckets.set(key, bucket);
        return false;
      }

      bucket.timestamps.push(now);
      buckets.set(key, bucket);
      return true;
    },

    /** Сколько мс осталось до следующего разрешённого сообщения (0 — можно) */
    retryAfter(key: string): number {
      const bucket = buckets.get(key);
      if (!bucket || bucket.timestamps.length < max) return 0;

      const oldest = bucket.timestamps[0];
      return Math.max(0, windowMs - (Date.now() - oldest));
    },

    /** Очистка (например, при disconnect) */
    clear(key: string) {
      buckets.delete(key);
    },

    /** Периодическая чистка, чтобы Map не рос */
    cleanup() {
      const now = Date.now();
      for (const [key, bucket] of buckets) {
        bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);
        if (bucket.timestamps.length === 0) buckets.delete(key);
      }
    },
  };
}
