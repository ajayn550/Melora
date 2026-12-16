import { Link } from 'react-router-dom';

/**
 * Brand logo component for MELORA.
 * Uses an original geometric craft-bloom mark paired with the Fraunces wordmark.
 */
export default function Logo({ showTagline = false, size = 'md', to = '/' }) {
  const sizes = {
    sm: {
      icon: 'w-8 h-8',
      word: 'text-xl',
      tag: 'text-[10px]',
    },
    md: {
      icon: 'w-9 h-9',
      word: 'text-2xl',
      tag: 'text-[11px]',
    },
    lg: {
      icon: 'w-11 h-11',
      word: 'text-3xl',
      tag: 'text-xs',
    },
  };

  const current = sizes[size] || sizes.md;

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <span
        className={`${current.icon} rounded-xl bg-terracotta-500 text-cream-50 flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105`}
        aria-hidden="true"
      >
        {/* Original MELORA petal-loom emblem */}
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="w-5 h-5"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6 23V11.5C6 9.567 7.567 8 9.5 8C11.02 8 12.31 8.98 12.78 10.42L16 19.5L19.22 10.42C19.69 8.98 20.98 8 22.5 8C24.433 8 26 9.567 26 11.5V23"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="7.5" r="2" fill="#FADCD0" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`${current.word} font-display font-semibold tracking-tight text-charcoal-900`}
        >
          MELORA
        </span>
        {showTagline && (
          <span
            className={`${current.tag} font-sans font-medium text-charcoal-600 tracking-wide mt-0.5`}
          >
            From Skills to Opportunities
          </span>
        )}
      </span>
    </span>
  );

  if (!to) return content;

  return (
    <Link to={to} aria-label="MELORA Home" className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 rounded-xl">
      {content}
    </Link>
  );
}
