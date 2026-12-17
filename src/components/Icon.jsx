const paths = {
  star: <><path d="M24 5l5.6 13.4L43 24l-13.4 5.6L24 43l-5.6-13.4L5 24l13.4-5.6z" /><path d="M10.6 10.6l7.8 7.8M29.6 29.6l7.8 7.8M37.4 10.6l-7.8 7.8M18.4 29.6l-7.8 7.800" /></>,
  crescent: <><path d="M30 7.500A18 18 0 1 0 41 31 15 15 0 1 1 30 7.500z" /><path d="M37 13v7M33.500 16.500h7" /></>,
  gem: <><path d="M14 9h20l9 11-19 20L5 20z" /><path d="M5 20h38M14 9l5 11 5 20 5-20 5-11" /></>,
  drape: <><path d="M24 5c-9 0-14 6-14 15 0 8 1 13-4 21 6 2 12 1 18-3 6 4 12 5 18 3-5-8-4-13-4-21 0-9-5-15-14-15z" /><path d="M24 12c-5 0-7.500 3.500-7.500 8s3 9.500 7.500 9.500 7.500-5 7.500-9.500-2.500-8-7.500-8z" /><path d="M17 25c0 6 2 10 7 13" /></>,
  selection: <><circle cx="24" cy="18" r="12" /><path d="M24 11l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" /><path d="M16 28l-3 15 11-6 11 6-3-15" /></>,
  detail: <><circle cx="21" cy="21" r="14" /><path d="M31 31l12 12" /><path d="M21 13l2.200 5.800L29 21l-5.800 2.200L21 29l-2.200-5.800L13 21l5.800-2.200z" /></>,
  design: <><circle cx="24" cy="10" r="4" /><path d="M22.500 13.700L12 43M25.500 13.700L36 43M24 6V3" /><path d="M9 29c9 7 21 7 30 0" /></>,
  vel: <><path d="M24 4c8 9 11 15 11 21 0 5-5 8-11 10-6-2-11-5-11-10 0-6 3-12 11-21z" /><path d="M24 13v31M18 40h12" /></>,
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
