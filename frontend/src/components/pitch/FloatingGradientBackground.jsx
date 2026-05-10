export default function FloatingGradientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-32 -left-28 h-72 w-72 rounded-full bg-gradient-to-br from-primary-400/25 to-transparent blur-3xl" />
      <div className="absolute top-24 right-0 h-80 w-80 rounded-full bg-gradient-to-br from-white/10 to-transparent blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-gradient-to-br from-primary-500/20 to-transparent blur-3xl" />
    </div>
  );
}
