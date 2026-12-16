"use client";

import { Button, IconButton, TextLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { ContrastToggle } from "@/components/ContrastToggle";
import { CloseIcon, SettingsIcon, StatsIcon } from "@/components/icons";
import { Key } from "@/components/Keyboard";
import { LogoIcon } from "@/components/LogoIcon";
import { LogoWordmark } from "@/components/LogoWordmark";
import { ModalPanel } from "@/components/Modal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Tile, type TileLook } from "@/components/Tile";

/** Class names are written out in full so Tailwind can find them. */
const COLOURS = [
  { token: "--bg", swatch: "bg-bg" },
  { token: "--surface", swatch: "bg-surface" },
  { token: "--surface-2", swatch: "bg-surface-2" },
  { token: "--border", swatch: "bg-border" },
  { token: "--border-strong", swatch: "bg-border-strong" },
  { token: "--text", swatch: "bg-text" },
  { token: "--text-muted", swatch: "bg-muted" },
  { token: "--link", swatch: "bg-link" },
  { token: "--error", swatch: "bg-error" },
  { token: "--ink", swatch: "bg-ink" },
  { token: "--green", swatch: "bg-green" },
  { token: "--yellow", swatch: "bg-yellow" },
  { token: "--tile", swatch: "bg-brand-tile" },
  { token: "--tile-correct", swatch: "bg-tile-correct" },
  { token: "--tile-present", swatch: "bg-tile-present" },
  { token: "--tile-absent", swatch: "bg-tile-absent" },
];

const TYPE_SCALE = [
  { name: "display · 40 / 1.05 / 700", className: "font-display text-display", sample: "Guess the word" },
  { name: "h1 · 28 / 1.15 / 700", className: "font-display text-h1", sample: "Nailed it." },
  { name: "h2 · 20 / 1.25 / 700", className: "font-display text-h2", sample: "How to play" },
  { name: "body · 16 / 1.55 / 400", className: "text-body", sample: "A deliberate change of direction." },
  { name: "small · 14 / 1.5 / 400", className: "text-small", sample: "What a company does when plan A isn't working." },
  { name: "caption · 13 / 1.4 / 500", className: "text-caption", sample: "No. 12 · Startup · 5 letters" },
];

const TILES: { look: TileLook; letter: string; name: string }[] = [
  { look: "empty", letter: "", name: "tile-empty" },
  { look: "typed", letter: "P", name: "tile-typed" },
  { look: "correct", letter: "I", name: "tile-correct" },
  { look: "present", letter: "V", name: "tile-present" },
  { look: "absent", letter: "O", name: "tile-absent" },
  { look: "ghost", letter: "T", name: "tile-ghost" },
];

const RADII = [
  { name: "tile 6", className: "rounded-tile" },
  { name: "key 6", className: "rounded-key" },
  { name: "button 10", className: "rounded-button" },
  { name: "card 14", className: "rounded-card" },
  { name: "modal 18", className: "rounded-modal" },
];

function noop() {}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="border-b border-border pb-1 text-caption text-muted">{title}</h2>
      {children}
    </section>
  );
}

/** Everything in the theme, drawn once. Rendered twice: light and dark. */
function Sheet({ theme }: { theme: "light" | "dark" }) {
  return (
    <div data-theme={theme} className="space-y-8 bg-bg p-6">
      <p className="font-display text-h2 capitalize">{theme}</p>

      <Section title="Logo">
        <LogoWordmark size={40} />
        <LogoIcon size={72} />
      </Section>

      <Section title="Colours">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLOURS.map((colour) => (
            <li key={colour.token}>
              <div className={`h-12 rounded-button border border-border-strong ${colour.swatch}`} />
              <p className="mt-1 text-caption">{colour.token}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type scale">
        {TYPE_SCALE.map((step) => (
          <div key={step.name}>
            <p className="text-caption text-muted">{step.name}</p>
            <p className={step.className}>{step.sample}</p>
          </div>
        ))}
        <div>
          <p className="text-caption text-muted">tile · clamp(24, 7vw, 32) / 1 / 700, uppercase</p>
          <p className="font-display text-tile uppercase">Pivot</p>
        </div>
      </Section>

      <Section title="Tile states">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {TILES.map((tile) => (
            <li key={tile.name}>
              <Tile letter={tile.letter} look={tile.look} />
              <p className="mt-1 text-caption">{tile.name}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Keyboard keys">
        <div className="flex max-w-board gap-1.5">
          <Key>Q</Key>
          <Key look="correct">W</Key>
          <Key look="present">E</Key>
          <Key look="absent">R</Key>
          <Key wide>Enter</Key>
        </div>
        <p className="text-caption text-muted">unused · correct · present · absent · wide</p>
      </Section>

      <Section title="Buttons">
        <div className="max-w-board space-y-3">
          <Button>Share result</Button>
          <Button variant="secondary">Secondary</Button>
          <div className="flex items-center gap-3">
            <TextLink>How to play</TextLink>
            <IconButton label="Stats">
              <StatsIcon />
            </IconButton>
            <IconButton label="Settings">
              <SettingsIcon />
            </IconButton>
            <IconButton label="Close">
              <CloseIcon />
            </IconButton>
          </div>
        </div>
      </Section>

      <Section title="Card">
        <Card>
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-h2 tracking-widest">PIVOT</h3>
            <span className="text-caption text-muted">Startup</span>
          </div>
          <p className="mt-3 text-caption text-muted">What it is</p>
          <p className="text-small">A deliberate change of direction, built on what the team learned.</p>
        </Card>
      </Section>

      <Section title="Modal">
        <div className="bg-backdrop p-6">
          <ModalPanel eyebrow="Gramzi No. 12" title="Nailed it." onClose={noop} className="rounded-modal">
            <p className="mt-1 text-small text-muted">Solved in 3 of 6.</p>
            <Button className="mt-4">Share result</Button>
          </ModalPanel>
        </div>
      </Section>

      <Section title="Radius">
        <ul className="flex flex-wrap gap-3">
          {RADII.map((radius) => (
            <li key={radius.name} className="text-center">
              <div className={`size-16 border border-border-strong bg-surface-2 ${radius.className}`} />
              <p className="mt-1 text-caption">{radius.name}</p>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

export function Styleguide() {
  return (
    <div className="min-h-dvh">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-6">
        <div>
          <h1 className="font-display text-h1">Styleguide</h1>
          <p className="text-small text-muted">
            Every token from app/globals.css. Development only.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-64">
            <ThemeToggle />
          </div>
          <label className="flex items-center gap-2 text-small">
            High contrast
            <ContrastToggle />
          </label>
        </div>
      </header>
      <div className="grid lg:grid-cols-2">
        <Sheet theme="light" />
        <Sheet theme="dark" />
      </div>
    </div>
  );
}
