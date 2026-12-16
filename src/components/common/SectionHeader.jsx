/**
 * Consistent section heading block used across MELORA pages.
 */
export default function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  action = null,
}) {
  const isCentered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-4 ${
        isCentered
          ? 'items-center text-center max-w-2xl mx-auto'
          : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={isCentered ? 'space-y-2.5' : 'space-y-2 max-w-2xl'}>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-600">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl sm:text-3xl lg:text-[2rem] font-display font-semibold text-charcoal-900 leading-tight">
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
