/** Sistema de diseño Multiservicios Kairo's
 *  Identidad: taller técnico, alto contraste, negro/blanco + acento ámbar.
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Superficies (de más oscuro a más claro)
        base: '#0E0E10',
        surface: '#18181B',
        elevated: '#1F1F23',
        line: '#2A2A2E',
        // Texto
        ink: '#FAFAFA',
        muted: '#A1A1AA',
        // Acento de marca (único) — cian eléctrico, a juego con el logo.
        accent: {
          DEFAULT: '#22D3EE',
          soft: '#67E8F9',
          deep: '#0E7490',
        },
        // Semánticos (solo para estados/chips)
        success: '#22C55E',
        danger: '#EF4444',
        warn: '#F59E0B',
        info: '#38BDF8',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '14px',
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.6)',
        glow: '0 0 0 1px rgba(34,211,238,0.4), 0 8px 30px -8px rgba(34,211,238,0.25)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        shimmer: 'shimmer 1.5s infinite',
      },
    },
  },
  plugins: [],
};
