import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

// Dibuja un código QR del valor dado en un canvas. Funciona offline.
export function QR({ value, size = 160 }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || !value) return;
    QRCode.toCanvas(ref.current, value, {
      width: size,
      margin: 1,
      color: { dark: '#0E0E10', light: '#FFFFFF' },
    }).catch(() => {});
  }, [value, size]);

  return <canvas ref={ref} className="bg-white" />;
}
