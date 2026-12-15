const Svg = ({ children, className = 'size-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{children}</svg>
)
export const HomeIcon = (p) => <Svg {...p}><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></Svg>
export const GridIcon = (p) => <Svg {...p}><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></Svg>
export const BagIcon = (p) => <Svg {...p}><path d="M5 8h14l-1 12H6zM9 9V6.5a3 3 0 0 1 6 0V9" /></Svg>
export const SearchIcon = (p) => <Svg {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></Svg>
export const CloseIcon = (p) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>
export const ChatIcon = (p) => <Svg {...p}><path d="M4 20l1.4-4A8 8 0 1 1 8.4 18.8z" /></Svg>

/** Destello dorado de la marca */
export const Sparkle = ({ className }) => (
  <svg viewBox="0 0 24 24" className={`pointer-events-none absolute text-oro ${className}`} fill="currentColor" aria-hidden="true">
    <path d="M12 0c1 7 4 11 12 12-8 1-11 5-12 12-1-7-4-11-12-12C8 11 11 7 12 0z" />
  </svg>
)
