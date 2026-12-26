export const Avatar = ({ src, name = 'User', size = 'md' }) => {
  const sizes = {
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };
  const initials = String(name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size] || sizes.md} shrink-0 rounded-full border border-slate-200 object-cover`}
      />
    );
  }
  return (
    <div
      className={`${sizes[size] || sizes.md} shrink-0 inline-flex items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700`}
    >
      {initials || 'U'}
    </div>
  );
};
