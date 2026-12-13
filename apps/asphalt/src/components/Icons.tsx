import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 16, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const ArrowRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </Svg>
);

export const ArrowLeft = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 12H5" />
    <path d="m11 18-6-6 6-6" />
  </Svg>
);

export const ArrowUpRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </Svg>
);

export const Pin = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.6" />
  </Svg>
);

export const Check = (p: IconProps) => (
  <Svg {...p} strokeWidth={2}>
    <path d="m4 12.5 5 5L20 6.5" />
  </Svg>
);

export const Close = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);

export const ChevronLeft = (p: IconProps) => (
  <Svg {...p}>
    <path d="m14 6-6 6 6 6" />
  </Svg>
);

export const ChevronRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="m10 6 6 6-6 6" />
  </Svg>
);

export const Search = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m16.5 16.5 4 4" />
  </Svg>
);

export const Clock = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 1.8" />
  </Svg>
);

export const Users = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20c0-3.2 2.5-5.4 5.5-5.4s5.5 2.2 5.5 5.4" />
    <path d="M16.5 5.2a3.2 3.2 0 0 1 0 5.9" />
    <path d="M18 14.8c1.7.7 2.8 2.3 2.8 4.4" />
  </Svg>
);

export const Bolt = (p: IconProps) => (
  <Svg {...p}>
    <path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" />
  </Svg>
);

export const Trophy = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
    <path d="M8 5H5v2a3 3 0 0 0 3 3M16 5h3v2a3 3 0 0 1-3 3" />
    <path d="M12 13v4M9 20h6" />
  </Svg>
);

export const Shirt = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 3.5 5 5.5 3.5 10l3 1v9h11v-9l3-1L19 5.5 15 3.5a3 3 0 0 1-6 0Z" />
  </Svg>
);

export const CalendarIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="1.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </Svg>
);

export const MapIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m3.5 6.5 5-2 7 2 5-2v13l-5 2-7-2-5 2v-13Z" />
    <path d="M8.5 4.5v13M15.5 6.5v13" />
  </Svg>
);

export const Camera = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3.5 8.5h3l1.5-2.5h8L17.5 8.5h3v10h-17v-10Z" />
    <circle cx="12" cy="13" r="3.4" />
  </Svg>
);

export const Mail = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
    <path d="m4 7 8 6 8-6" />
  </Svg>
);

export const Flame = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3s5 4.2 5 9a5 5 0 0 1-10 0c0-2.2 1.2-4 2.4-5.4C10.6 5.2 12 3 12 3Z" />
  </Svg>
);

export const RouteIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="6" cy="19" r="2.4" />
    <circle cx="18" cy="5" r="2.4" />
    <path d="M8.4 19h4.1a3 3 0 0 0 0-6h-1a3 3 0 0 1 0-6h4.1" />
  </Svg>
);

export const Waves = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 8.5c2 0 2-1.6 4.5-1.6S10 8.5 12 8.5s2-1.6 4.5-1.6S19 8.5 21 8.5" />
    <path d="M3 13c2 0 2-1.6 4.5-1.6S10 13 12 13s2-1.6 4.5-1.6S19 13 21 13" />
    <path d="M3 17.5c2 0 2-1.6 4.5-1.6s2.5 1.6 4.5 1.6 2-1.6 4.5-1.6 2.5 1.6 4.5 1.6" />
  </Svg>
);

export const Title = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h16M12 7v13M8.5 20h7" />
  </Svg>
);

export const Bookmark = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 4h12v16l-6-4.4L6 20V4Z" />
  </Svg>
);

export const Briefcase = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="7.5" width="18" height="12" rx="1.5" />
    <path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7" />
    <path d="M3 12.5h18M10 12.5v2h4v-2" />
  </Svg>
);

export const Code = (p: IconProps) => (
  <Svg {...p}>
    <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13" />
  </Svg>
);

export const PenTool = (p: IconProps) => (
  <Svg {...p}>
    <path d="m12 3 6 6-9 9H4v-5l8-8Z" />
    <path d="m9 6 9 9M7 17h.01" />
  </Svg>
);

export const Layers = (p: IconProps) => (
  <Svg {...p}>
    <path d="m12 3 9 5-9 5-9-5 9-5Z" />
    <path d="m3 12.5 9 5 9-5M3 16.5l9 5 9-5" />
  </Svg>
);

export const Rocket = (p: IconProps) => (
  <Svg {...p}>
    <path d="M13.5 4.5c3.5-1.4 6-1 6-1s.4 2.5-1 6c-1.1 2.8-4.4 5.6-7 7L8 13c1.4-2.6 4.2-5.9 7-8.5Z" />
    <circle cx="15.5" cy="8.5" r="1.6" />
    <path d="M8 13 4.5 12l2-3h4M11 16l1 3.5 3-2v-4M6 18l-2 2" />
  </Svg>
);

export const Plus = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const UserPlus = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20c0-3.2 2.5-5.4 5.5-5.4 1.5 0 2.8.5 3.8 1.4" />
    <path d="M18 14v6M15 17h6" />
  </Svg>
);

export const Send = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-8-8-4L21 3Z" />
  </Svg>
);

export const FileText = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </Svg>
);

export const Shield = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3.2 5 6v5.4c0 4.2 2.9 7.7 7 9.4 4.1-1.7 7-5.2 7-9.4V6l-7-2.8Z" />
    <path d="M9.4 12.2h5.2" />
  </Svg>
);

export const ShieldCheck = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3.2 5 6v5.4c0 4.2 2.9 7.7 7 9.4 4.1-1.7 7-5.2 7-9.4V6l-7-2.8Z" />
    <path d="m9 12.2 2.1 2.1 3.9-4.1" />
  </Svg>
);

/** Two arcs, two arrowheads: the card has a reverse side. */
export const Flip = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 11.2A8 8 0 0 0 6.2 6.2L4 8.4" />
    <path d="M4 4.6v3.8h3.8" />
    <path d="M4 12.8a8 8 0 0 0 13.8 5l2.2-2.2" />
    <path d="M20 19.4v-3.8h-3.8" />
  </Svg>
);

export const LogoMark = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 2.6h5.1L12 8.6l3.9-6H21l-6.6 10v8.8H9.6v-8.8L3 2.6Z" fill="currentColor" />
  </svg>
);
