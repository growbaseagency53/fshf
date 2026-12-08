export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 54" className={className} fill="none">
      <path
        d="M24 1 45 8.5V26c0 14-9 21.6-21 27C12 47.6 3 40 3 26V8.5Z"
        fill="url(#logoGrad)"
        stroke="#ffffff22"
        strokeWidth="1"
      />
      <path d="M24 6 40 11.5V26c0 11.2-7 17.3-16 21.8C15 43.3 8 37.2 8 26V11.5Z" fill="#0b0f1a" opacity="0.35" />
      <circle cx="24" cy="24" r="8.2" fill="#f4f6fa" />
      <path
        d="m24 17.3 2.1 4.26 4.7.68-3.4 3.3.8 4.66L24 28l-4.2 2.2.8-4.66-3.4-3.3 4.7-.68Z"
        fill="#0b0f1a"
      />
      <path d="M24 2 24 52" stroke="#ffffff33" strokeWidth="0.6" />
      <defs>
        <linearGradient id="logoGrad" x1="3" y1="1" x2="45" y2="53" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff3b52" />
          <stop offset="1" stopColor="#8f0c1c" />
        </linearGradient>
      </defs>
    </svg>
  )
}
