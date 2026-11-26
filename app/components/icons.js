// app/components/icons.js
// Minimal, consistent stroke icon set. Replaces all decorative glyphs so no
// stray symbols (arrows, checks, separators) appear in the interface.

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
};

function Svg({ className = 'w-5 h-5', children, ...rest }) {
  return (
    <svg className={className} {...base} {...rest} aria-hidden="true">
      {children}
    </svg>
  );
}

export const DashboardIcon = (p) => (
  <Svg {...p}><path d="M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z" /></Svg>
);
export const SendIcon = (p) => (
  <Svg {...p}><path d="M12 19V5m0 0-6 6m6-6 6 6" /></Svg>
);
export const RequestIcon = (p) => (
  <Svg {...p}><path d="M12 5v14m0 0 6-6m-6 6-6-6" /></Svg>
);
export const SplitIcon = (p) => (
  <Svg {...p}><path d="M4 6h5l3 6 3-6h5M4 18h5m6 0h5m-8 0 2-2m-2 2 2 2" /></Svg>
);
export const HistoryIcon = (p) => (
  <Svg {...p}><path d="M12 8v4l3 2" /><path d="M3.5 12a8.5 8.5 0 1 0 2.4-5.9M3 4v3.5h3.5" /></Svg>
);
export const WalletIcon = (p) => (
  <Svg {...p}><path d="M3 8a2 2 0 0 1 2-2h12v4M3 8v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H3Z" /><circle cx="16.5" cy="13" r="1.2" /></Svg>
);
export const ScanIcon = (p) => (
  <Svg {...p}><path d="M4 8V6a2 2 0 0 1 2-2h2m8 0h2a2 2 0 0 1 2 2v2m0 8v2a2 2 0 0 1-2 2h-2m-8 0H6a2 2 0 0 1-2-2v-2M4 12h16" /></Svg>
);
export const ArrowRight = (p) => (
  <Svg {...p}><path d="M5 12h14m0 0-6-6m6 6-6 6" /></Svg>
);
export const ArrowUpRight = (p) => (
  <Svg {...p}><path d="M7 17 17 7m0 0H8m9 0v9" /></Svg>
);
export const ArrowDownLeft = (p) => (
  <Svg {...p}><path d="M17 7 7 17m0 0h9m-9 0V8" /></Svg>
);
export const ChevronLeft = (p) => (
  <Svg {...p}><path d="m15 19-7-7 7-7" /></Svg>
);
export const ChevronDown = (p) => (
  <Svg {...p}><path d="m6 9 6 6 6-6" /></Svg>
);
export const CheckIcon = (p) => (
  <Svg {...p}><path d="m5 13 4 4L19 7" /></Svg>
);
export const CopyIcon = (p) => (
  <Svg {...p}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></Svg>
);
export const ExternalIcon = (p) => (
  <Svg {...p}><path d="M14 4h6v6m0-6L10 14M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" /></Svg>
);
export const CloseIcon = (p) => (
  <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>
);
export const LockIcon = (p) => (
  <Svg {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Svg>
);
export const PlusIcon = (p) => (
  <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
);
export const UserIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></Svg>
);
export const ChatIcon = (p) => (
  <Svg {...p}><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l.9-4.4A8 8 0 1 1 21 12Z" /></Svg>
);
export const ShieldIcon = (p) => (
  <Svg {...p}><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z" /><path d="m9 12 2 2 4-4" /></Svg>
);
export const BoltIcon = (p) => (
  <Svg {...p}><path d="M13 3 4 14h6l-1 7 9-11h-6l1-7Z" /></Svg>
);
export const GlobeIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 6 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-6-3.5-9s1-6.5 3.5-9Z" /></Svg>
);
export const RefreshIcon = (p) => (
  <Svg {...p}><path d="M4 12a8 8 0 0 1 13.7-5.7L20 8M20 4v4h-4M20 12a8 8 0 0 1-13.7 5.7L4 16m0 4v-4h4" /></Svg>
);
