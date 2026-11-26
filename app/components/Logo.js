// app/components/Logo.js
export default function Logo({ size = 'md' }) {
  const word =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className={`inline-flex items-center select-none ${word} font-display font-bold tracking-tight text-[var(--text)]`}>
      migo.
    </span>
  );
}
