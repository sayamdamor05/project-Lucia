// The small closed envelope drawn by LetterButton: cream paper in the scene's ink line, with a pink wax seal.
export const INK = "#1f0743";

export function Envelope({ seal = "?" }: { seal?: string }) {
  return (
    <svg viewBox="0 0 120 84" className="letter-svg" aria-hidden="true">
      <rect x="4" y="4" width="112" height="76" rx="6" fill="#fff3dc" stroke={INK} strokeWidth="5" />
      <path d="M6 76L50 44M114 76L70 44" stroke={INK} strokeWidth="3.5" strokeLinecap="round" opacity=".55" />
      <path d="M6 8L60 50L114 8" fill="#f6dcc0" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <circle cx="60" cy="50" r="13" fill="var(--pink)" stroke={INK} strokeWidth="4" />
      <text x="60" y="57" textAnchor="middle" fontSize="19" fill="var(--yellow)" style={{ fontFamily: "var(--font-anton)" }}>{seal}</text>
    </svg>
  );
}
