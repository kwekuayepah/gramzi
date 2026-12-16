import { ImageResponse } from "next/og";

export const alt = "Gramzi, the daily word game for tech and startup people";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COLORS = {
  paper: "#f7f5f0",
  ink: "#1b1d22",
  muted: "#6b6f78",
  accent: "#4f46e5",
  correct: "#2e9e5b",
  present: "#d99a1c",
  absent: "#7d828c",
};

/** The name spelled out as a solved row, with a couple of near misses for flavour. */
const TILES = [
  { letter: "G", color: COLORS.correct },
  { letter: "R", color: COLORS.correct },
  { letter: "A", color: COLORS.present },
  { letter: "M", color: COLORS.correct },
  { letter: "Z", color: COLORS.absent },
  { letter: "I", color: COLORS.correct },
];

/** Generated once at build time. Used for link previews in chat and social apps. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: COLORS.paper,
          color: COLORS.ink,
        }}
      >
        <div style={{ display: "flex", gap: 16 }}>
          {TILES.map((tile) => (
            <div
              key={tile.letter}
              style={{
                width: 140,
                height: 140,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 16,
                background: tile.color,
                color: "#ffffff",
                fontSize: 92,
                fontWeight: 700,
              }}
            >
              {tile.letter}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", marginTop: 56, fontSize: 44 }}>
          The daily word game for tech and startup people
        </div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 30, color: COLORS.muted }}>
          Six guesses. A few clues. One explainer you&apos;ll actually use.
        </div>
      </div>
    ),
    size,
  );
}
