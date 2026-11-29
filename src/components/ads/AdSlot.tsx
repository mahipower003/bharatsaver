'use client';

import { useEffect, useRef } from 'react';

type AdSlotProps = {
  slot?: string;
  format?: 'auto' | 'horizontal' | 'rectangle';
  className?: string;
};

/**
 * CLS-safe AdSense container.
 * Reserves explicit dimensions (min-height + aspect-ratio) before the ad script paints
 * so third-party ad injection never shifts calculator controls or article text.
 */
export function AdSlot({ slot = 'auto', format = 'horizontal', className = '' }: AdSlotProps) {
  const pushed = useRef(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || pushed.current) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
      pushed.current = true;
    } catch {
      // AdSense script blocked or not yet ready — container stays reserved without layout shift
    }
  }, []);

  if (process.env.NODE_ENV !== 'production') {
    return null;
  }

  return (
    <div
      className={`my-6 w-full overflow-hidden rounded-lg bg-muted/10 flex items-center justify-center min-h-[250px] sm:min-h-[120px] sm:aspect-[6/1] [contain:layout_style] print-hide ${className}`}
      aria-label="Advertisement"
    >
      <ins
        className="adsbygoogle block w-full h-full"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-6935097890040585"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
