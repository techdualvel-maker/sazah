const paths = {
  star: <><path d="M24 5l5.6 13.4L43 24l-13.4 5.6L24 43l-5.6-13.4L5 24l13.4-5.6z" /><path d="M10.6 10.6l7.8 7.8M29.6 29.6l7.8 7.8M37.4 10.6l-7.8 7.8M18.4 29.6l-7.8 7.800" /></>,
  crescent: <><path d="M30 7.500A18 18 0 1 0 41 31 15 15 0 1 1 30 7.500z" /><path d="M37 13v7M33.500 16.500h7" /></>,
  line: <><path d="M4 33c9-22 17-22 20-9s11 13 20-9" /><path d="M4 40c10-17 17-18 20-9s10 9 20-6" opacity=".55" /></>,
  light: <><circle cx="24" cy="24" r="8.500" /><path d="M24 4v7M24 37v7M4 24h7M37 24h7M9.900 9.900l4.900 4.900M33.200 33.200l4.900 4.900M38.100 9.900l-4.900 4.900M14.800 33.200l-4.900 4.900" /></>,
  arrow: <path d="M5 24h37M31 13c2 6 5 9 11 11-6 2-9 5-11 11" />,
  close: <path d="M11 11l26 26M37 11L11 37" />,
}

export default function Icon({ name, size = 24, className = '' }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 48 48" fill="none"
      stroke="currentColor" strokeWidth={size < 32 ? 2.2 : 1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
