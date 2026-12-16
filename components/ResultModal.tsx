"use client";

import { useEffect, useState } from "react";
import { GAME_NAME, MAX_GUESSES } from "@/lib/config";
import { getCurrentStreak, getWinPercent } from "@/lib/stats";
import type { GameStatus, Stats, Word } from "@/lib/types";

/** Indexed by number of guesses taken. Kind, never smug. */
const WIN_LINES = [
  "First try. Suspicious, but we'll allow it.",
  "Two guesses. You've clearly sat through the meetings.",
  "Three. Smooth.",
  "Got it in four. Solid work.",
  "Five. A late pivot, but it landed.",
  "Down to the wire. Shipped is shipped.",
];

const LOSS_LINE = "Not this time. Now you'll know it in the next meeting.";

type ResultModalProps = {
  status: GameStatus;
  word: Word;
  puzzleNumber: number;
  guessCount: number;
  stats: Stats;
  shareText: string;
  onClose: () => void;
};

type CopyState = "idle" | "copied" | "failed";

export function ResultModal({
  status,
  word,
  puzzleNumber,
  guessCount,
  stats,
  shareText,
  onClose,
}: ResultModalProps) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const finished = status !== "playing";

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  const headline = !finished
    ? "Your stats"
    : status === "won"
      ? WIN_LINES[Math.min(guessCount, WIN_LINES.length) - 1]
      : LOSS_LINE;

  return (
    <div
      className="fixed inset-0 z-10 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        onClick={(event) => event.stopPropagation()}
        className="animate-rise max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-surface p-5 shadow-2xl sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-ink/50 uppercase">
              {GAME_NAME} #{puzzleNumber}
            </p>
            <h2 id="result-title" className="mt-1 text-xl leading-tight font-bold text-balance">
              {headline}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close"
            className="-mt-1 -mr-1 rounded-full p-2 text-xl leading-none text-ink/60 hover:bg-key hover:text-ink"
          >
            ✕
          </button>
        </div>

        {finished && <Explainer word={word} />}

        <StatsPanel stats={stats} puzzleNumber={puzzleNumber} highlight={status === "won" ? guessCount : null} />

        {finished && (
          <div className="mt-5">
            <button
              type="button"
              onClick={copyResult}
              className="w-full rounded-xl bg-accent px-4 py-3 font-semibold text-white transition-transform active:scale-[0.98]"
            >
              {copyState === "copied" ? "Copied. Go brag." : "Share result"}
            </button>
            {copyState === "failed" && (
              <div className="mt-3">
                <p className="text-sm text-ink/70">
                  Your browser blocked the copy. Select the text below and copy it yourself:
                </p>
                <textarea
                  readOnly
                  value={shareText}
                  rows={shareText.split("\n").length}
                  onFocus={(event) => event.currentTarget.select()}
                  className="mt-2 w-full resize-none rounded-lg border border-line bg-paper p-2 font-mono text-sm"
                />
              </div>
            )}
            <p className="mt-3 text-center text-xs text-ink/50">A new word drops at midnight UTC.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Explainer({ word }: { word: Word }) {
  const parts = [
    { title: "What it is", body: word.whatItIs },
    { title: "Why people care", body: word.whyPeopleCare },
    { title: "Say it like a pro", body: `“${word.sayItLikeAPro}”` },
  ];

  return (
    <article className="mt-4 rounded-xl border border-line bg-paper p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-mono text-2xl font-bold tracking-widest">{word.word}</h3>
        <span className="text-xs font-semibold tracking-wide text-accent uppercase">{word.category}</span>
      </div>
      <dl className="mt-3 space-y-3">
        {parts.map((part) => (
          <div key={part.title}>
            <dt className="text-xs font-semibold tracking-wide text-ink/50 uppercase">{part.title}</dt>
            <dd className="mt-0.5 text-sm leading-relaxed">{part.body}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

type StatsPanelProps = {
  stats: Stats;
  puzzleNumber: number;
  /** The guess count to highlight in the distribution, if today was a win. */
  highlight: number | null;
};

function StatsPanel({ stats, puzzleNumber, highlight }: StatsPanelProps) {
  const figures = [
    { label: "Played", value: stats.played },
    { label: "Win %", value: getWinPercent(stats) },
    { label: "Streak", value: getCurrentStreak(stats, puzzleNumber) },
    { label: "Best streak", value: stats.maxStreak },
  ];
  const mostWins = Math.max(1, ...stats.distribution);

  return (
    <section aria-label="Statistics" className="mt-5">
      <dl className="grid grid-cols-4 gap-2 text-center">
        {figures.map((figure) => (
          <div key={figure.label} className="flex flex-col-reverse">
            <dt className="text-[0.68rem] leading-tight text-ink/60">{figure.label}</dt>
            <dd className="text-2xl font-bold tabular-nums">{figure.value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-4 text-xs font-semibold tracking-wide text-ink/50 uppercase">Guess distribution</h3>
      <ol className="mt-2 space-y-1">
        {stats.distribution.slice(0, MAX_GUESSES).map((count, index) => {
          const isToday = highlight === index + 1;
          return (
            <li key={index} className="flex items-center gap-2 text-sm">
              <span className="w-3 font-mono text-ink/60">{index + 1}</span>
              <span
                className={`min-w-6 rounded px-1.5 py-0.5 text-right font-mono text-xs font-semibold tabular-nums ${isToday ? "bg-correct text-on-tile" : "bg-key text-ink"}`}
                style={{ width: `${(count / mostWins) * 100}%` }}
                aria-label={`${count} ${count === 1 ? "win" : "wins"} in ${index + 1}`}
              >
                {count}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
