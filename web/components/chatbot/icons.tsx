const paths = {
  form: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  bus: "M5 17V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11zM5 12h14M8 17v2.5M16 17v2.5M8.5 14.6h.01M15.5 14.6h.01",
  book: "M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5zM12 6.5v13",
  award: "M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13.2 7.5 20.5 12 18l4.500 2.5L15 13.200",
  key: "M8 16a4 4 0 1 1 3.500-5.900L20 10v3h-2v2h-3v-2h-3.500A4 4 0 0 1 8 16zM7.500 12h.01",
  phone: "M6 4h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16 16 0 0 1 4 6.200 2 2 0 0 1 6 4z",
  send: "M12 19V5M6 11l6-6 6 6",
  close: "M6 6l12 12M18 6 6 18",
  restart: "M4.500 12a7.500 7.500 0 1 0 2.300-5.400L4.500 9M4.500 4.500V9H9",
  out: "M8 16 16 8M9.500 8H16v6.500",
  next: "M5 12h14M13 6l6 6-6 6",
} as const;

export type IconName = keyof typeof paths;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
