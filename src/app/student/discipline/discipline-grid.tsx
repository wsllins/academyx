import type { ReactNode } from "react";
import { CardItem } from "../../../components/card-item";
import { mockDisciplines } from "../../../pages/student/discipline.js";

const disciplineIcons: Record<string, ReactNode> = {
  calculator: (
    <svg
      className="size-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="16" height="20" x="4" y="2" rx="2" />
      <line x1="8" x2="16" y1="6" y2="6" />
      <line x1="16" x2="16" y1="14" y2="18" />
      <path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01" />
    </svg>
  ),
  languages: (
    <svg
      className="size-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 8 6 6m-7 0 6-6 2 3M2 5h12M7 2h1m14 20-5-10-5 10m2-4h6" />
    </svg>
  ),
  leaf: (
    <svg
      className="size-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.1 2 9 0 5.5-4.5 9-10 9Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  ),
};

export default function DisciplineGrid() {
  return (
    <>
      {mockDisciplines.map((item) => (
        <CardItem
          key={item.id}
          discipline={{ ...item, icon: disciplineIcons[item.icon] }}
        />
      ))}
    </>
  );
}
