interface ChevronRightIconProps {
  className?: string;
}

// Points "forward" in the reading direction: mirrored in Arabic (right-to-left).
function ChevronRightIcon({ className = '' }: ChevronRightIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`rtl:-scale-x-100 ${className}`}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export default ChevronRightIcon;
