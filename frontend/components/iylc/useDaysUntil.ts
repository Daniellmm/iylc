'use client';

import { useEffect, useState } from 'react';

// Whole days left until the date, refreshed every minute. Null until mounted, so the server and
// the first client render agree and the number fades in instead of flashing a stale value.
export function useDaysUntil(isoDate: string) {
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(isoDate).getTime();
    const update = () => setDays(Math.max(Math.ceil((target - Date.now()) / 86_400_000), 0));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [isoDate]);

  return days;
}
