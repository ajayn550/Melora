import { useState } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * Image component with lazy loading and graceful fallback UI
 * if an asset fails to load.
 */
export default function SmartImage({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  eager = false,
  fallbackText = 'MELORA Craft',
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-cream-100 text-charcoal-400 p-4 text-center ${wrapperClassName} ${className}`}
        role="img"
        aria-label={alt || fallbackText}
      >
        <ImageOff className="w-7 h-7 mb-2 text-terracotta-400" aria-hidden="true" />
        <span className="text-xs font-medium text-charcoal-600">{fallbackText}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
