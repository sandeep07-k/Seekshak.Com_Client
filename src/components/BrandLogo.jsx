export const BrandLogo = ({ size = 'md', showDomain = true }) => {
  const dims =
    size === 'lg' ? 'h-11 w-11' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/logo.png"
        alt="Seekshak.com logo"
        className={`${dims} shrink-0 object-contain drop-shadow-sm transition-transform hover:scale-105`}
      />
      <span className="text-lg font-extrabold tracking-tight text-slate-900">
        Seekshak
        {showDomain && (
          <span className="bg-gradient-to-r from-[#5B5BFF] to-[#0EA5E9] bg-clip-text text-transparent">
            .com
          </span>
        )}
      </span>
    </span>
  );
};
