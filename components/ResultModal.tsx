"use client";

import { useState } from "react";
import { GAME_NAME, MAX_GUESSES, TOAST_MS } from "@/lib/config";
import { deliverShare } from "@/lib/share";
import { getCurrentStreak, getWinPercent } from "@/lib/stats";
import type { GameStatus, Stats, Word } from "@/lib/types";
import { Button } from "./Button";
import { Card } from "./Card";
import { Modal } from "./Modal";

const HEADLINES: Record<GameStatus, string> = {
  playing: "Your stats",
  won: "Nailed it.",
  lost: "Next one's yours.",
};

type ResultModalProps = {
  status: GameStatus;
  word: Word;
  puzzleNumber: number;
  guessCount: number;
  stats: Stats;
  shareText: string;
  /** Wait this long before appearing, so the board can finish animating. */
  delayMs?: number;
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
  delayMs,
  onClose,
}: ResultModalProps) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const finished = status !== "playing";

  async function shareResult() {
    // Wrapped so the browser functions keep their `this`, and are only passed
    // on where the browser actually has them.
    const outcome = await deliverShare(shareText, {
      share: typeof navigator.share === "function" ? (data) => navigator.share(data) : undefined,
      copy: navigator.clipboard ? (text) => navigator.clipboard.writeText(text) : undefined,
    });

    if (outcome === "copied") {
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), TOAST_MS);
    } else if (outcome === "failed") {
      setCopyState("failed");
    }
    // "shared" and "cancelled" need nothing: the share sheet was its own feedback.
  }

  const summary =
    status === "won"
      ? `Solved in ${guessCount} of ${MAX_GUESSES}.`
      : status === "lost"
        ? `The word was ${word.word}.`
        : null;

  return (
    <Modal
      eyebrow={`${GAME_NAME} No. ${puzzleNumber}`}
      title={HEADLINES[status]}
      delayMs={delayMs}
      onClose={onClose}
    >
      {summary && <p className="mt-1 text-small text-muted">{summary}</p>}

      {finished && <Explainer word={word} />}

      {finished && (
        <div className="relative mt-4">
          {copyState === "copied" && (
            <p
              role="status"
              className="animate-toast absolute -top-10 left-1/2 -translate-x-1/2 rounded-button bg-text px-3 py-1.5 text-caption text-bg"
            >
              Copied
            </p>
          )}
          <Button onClick={shareResult}>Share result</Button>
          {copyState === "failed" && (
            <div className="mt-3">
              <p className="text-small text-muted">
                Sharing was blocked. Select the text below and copy it yourself.
              </p>
              <textarea
                readOnly
                value={shareText}
                rows={shareText.split("\n").length}
                onFocus={(event) => event.currentTarget.select()}
                className="mt-2 w-full resize-none rounded-button border border-border bg-bg p-3 text-small"
              />
            </div>
          )}
          <p className="mt-3 text-center text-caption text-muted">A new word arrives at midnight UTC.</p>
        </div>
      )}

      <StatsPanel stats={stats} puzzleNumber={puzzleNumber} highlight={status === "won" ? guessCount : null} />
    </Modal>
  );
}

function Explainer({ word }: { word: Word }) {
  const parts = [
    { title: "What it is", body: word.whatItIs },
    { title: "Why people care", body: word.whyPeopleCare },
    { title: "Say it like a pro", body: `“${word.sayItLikeAPro}”` },
  ];

  return (
    <Card as="article" className="mt-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-h2 tracking-widest">{word.word}</h3>
        <span className="text-caption text-muted">{word.category}</span>
      </div>
      <dl className="mt-3 space-y-3">
        {parts.map((part) => (
          <div key={part.title}>
            <dt className="text-caption text-muted">{part.title}</dt>
            <dd className="text-small">{part.body}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

type StatsPanelProps = {
  stats: Stats;
  puzzleNumber: number;
  /** The guess count to highlight in the distribution, if today was a win. */
  highlight: number | null;
};

export function StatsPanel({ stats, puzzleNumber, highlight }: StatsPanelProps) {
  const figures = [
    { label: "Played", value: stats.played },
    { label: "Win %", value: getWinPercent(stats) },
    { label: "Streak", value: getCurrentStreak(stats, puzzleNumber) },
    { label: "Best", value: stats.maxStreak },
  ];
  const mostWins = Math.max(1, ...stats.distribution);

  return (
    <Card as="section" aria-label="Statistics" className="mt-4">
      <dl className="grid grid-cols-4 gap-2 text-center">
        {figures.map((figure) => (
          <div key={figure.label} className="flex flex-col-reverse">
            <dt className="text-caption text-muted">{figure.label}</dt>
            <dd className="font-display text-h1">{figure.value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-4 text-caption text-muted">Guess distribution</h3>
      <ol className="mt-2 space-y-1">
        {stats.distribution.map((count, index) => {
          const isToday = highlight === index + 1;
          return (
            <li key={index} className="flex items-center gap-2 text-caption">
              <span className="w-3 text-muted tabular-nums">{index + 1}</span>
              <span
                className={`min-w-6 rounded-key px-2 py-0.5 text-right tabular-nums ${isToday ? "bg-tile-correct text-on-hit" : "bg-surface-2 text-text"}`}
                style={{ width: `${(count / mostWins) * 100}%` }}
                aria-label={`${count} ${count === 1 ? "win" : "wins"} in ${index + 1}`}
              >
                {count}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
