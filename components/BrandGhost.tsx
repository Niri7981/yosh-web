export default function BrandGhost({ className = "mark-ghost" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 128 128" aria-hidden="true" focusable="false">
      <path fill="currentColor" fillRule="evenodd" d="M3 96C30 79 45 25 85 12c29-9 42 13 34 43-8 33-16 54-48 64 7-8 11-17 13-25-19 19-39 24-57 24 16-12 25-25 28-40C42 91 26 100 3 96Zm81-49c0 3.3 1 5.7 2.5 5.7 1.6 0 2.8-2.6 2.8-5.9 0-3.3-.8-5.8-2.4-5.8-1.5 0-2.8 2.8-2.9 6Zm13-.9c0 3.3 1 5.7 2.6 5.7s2.7-2.5 2.7-5.8c0-3.3-.8-5.8-2.4-5.8-1.5 0-2.8 2.6-2.9 5.9Z" />
    </svg>
  );
}
