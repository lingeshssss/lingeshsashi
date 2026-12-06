"use client";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Album } from "@/lib/content";
import { Arrow, pad } from "@/components/ui";

// An easter egg: every album cover on the About page opens a ten-question
// "name the song" quiz. Clips are Apple Music's official 30-second previews,
// streamed from Apple (see scripts/fetch-previews.mjs); nothing is hosted
// here. Ten correct answers unlock a link to my Spotify profile.

type Track = { name: string; preview: string };
type Release = { release: string; url: string; tracks: Track[] };
type Round = {
  answer: string;
  preview: string;
  options: string[];
  start: number;
};

const ROUNDS = 10;
const SNIPPET = 8; // seconds of each preview to play

// The prize is kept out of plain text so it isn't the first thing a curious
// visitor finds in the page source. This is a game, not security.
const vault =
  "==QdoRzdvNmdslncodzaywWZtlXdmNmejNTeoFzMvIXZzV3Lt92YuknZpR3bwNnLuVGcv9yL6MHc0RHa";
const prize = () => atob(vault.split("").reverse().join(""));

function shuffle<T>(list: readonly T[]) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Ten different songs; each round offers the answer and three other songs
// from the same album, and starts the clip somewhere in its first 20 seconds.
function buildRounds(tracks: Track[]): Round[] {
  return shuffle(tracks)
    .slice(0, ROUNDS)
    .map((track) => ({
      answer: track.name,
      preview: track.preview,
      options: shuffle([
        track.name,
        ...shuffle(tracks.filter((t) => t.name !== track.name))
          .slice(0, 3)
          .map((t) => t.name),
      ]),
      start: 2 + Math.floor(Math.random() * 18),
    }));
}

export function AlbumQuiz({
  album,
  className = "",
  children,
}: {
  album: Album;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={`quiz-trigger ${className}`}
        aria-haspopup="dialog"
        aria-label={`${album.title}: play the song quiz`}
        onClick={() => setOpen(true)}
      >
        {children}
        <span className="quiz-hint" aria-hidden="true">
          Click
        </span>
      </button>
      {open && <QuizDialog album={album} onClose={() => setOpen(false)} />}
    </>
  );
}

function QuizDialog({ album, onClose }: { album: Album; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  // undefined while the track list loads; null if the album has none.
  const [release, setRelease] = useState<Release | null | undefined>();
  const [rounds, setRounds] = useState<Round[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  // The track list is only fetched once someone actually opens a quiz.
  useEffect(() => {
    let live = true;
    import("@/lib/previews.json").then((data) => {
      if (!live) return;
      const found = (data.default as Record<string, Release>)[album.title];
      setRelease(found ?? null);
      if (found) setRounds(buildRounds(found.tracks));
    });
    return () => {
      live = false;
    };
  }, [album.title]);

  const round = rounds[index];
  const won = done && score === rounds.length;

  function stop() {
    audio.current?.pause();
    setPlaying(false);
  }
  function play() {
    const el = audio.current;
    if (!el || !round) return;
    setFailed(false);
    setProgress(0);
    el.currentTime = round.start;
    el.play().then(
      () => setPlaying(true),
      () => {
        setPlaying(false);
        setFailed(true);
      },
    );
  }
  function choose(name: string) {
    if (picked || !round) return;
    stop();
    setPicked(name);
    if (name === round.answer) setScore((s) => s + 1);
  }
  function next() {
    setPicked(null);
    setProgress(0);
    setFailed(false);
    if (index + 1 >= rounds.length) setDone(true);
    else setIndex(index + 1);
  }
  function restart() {
    if (!release) return;
    setRounds(buildRounds(release.tracks));
    setIndex(0);
    setScore(0);
    setPicked(null);
    setProgress(0);
    setFailed(false);
    setDone(false);
  }

  return (
    <dialog
      ref={dialog}
      className="lightbox quiz"
      data-won={won || undefined}
      aria-labelledby="quiz-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div className="lightbox-inner">
        <div className="lightbox-bar">
          <span className="label">
            {done
              ? "Result"
              : `Question ${pad(index + 1)} / ${pad(rounds.length || ROUNDS)}`}
          </span>
          <button
            type="button"
            className="text-button"
            onClick={() => dialog.current?.close()}
            autoFocus
          >
            Close <span aria-hidden="true">(Esc)</span>
          </button>
        </div>

        <div className="quiz-body">
          <header className="quiz-album">
            <Image
              className="album-thumb"
              src={album.cover}
              alt=""
              width={160}
              height={160}
              sizes="64px"
            />
            <div>
              <p className="label">Name the song</p>
              <h2 id="quiz-title">{album.title}</h2>
              <p className="album-meta">
                {album.credit} · {album.year}
              </p>
            </div>
          </header>

          {release === undefined && <p className="quiz-note">Loading…</p>}
          {release === null && (
            <p className="quiz-note">
              This album’s previews aren’t available right now.
            </p>
          )}

          {round && !done && (
            <div className="quiz-round" key={index}>
              <audio
                ref={audio}
                src={round.preview}
                preload="auto"
                onTimeUpdate={(e) => {
                  const t = e.currentTarget.currentTime - round.start;
                  setProgress(Math.min(1, Math.max(0, t / SNIPPET)));
                  if (t >= SNIPPET) stop();
                }}
                onEnded={stop}
              />
              <div className="quiz-player">
                <button
                  type="button"
                  className="button primary"
                  onClick={playing ? stop : play}
                >
                  {playing ? "Stop" : picked ? "Play again" : "Play snippet"}
                </button>
                <span className="quiz-progress" aria-hidden="true">
                  <span style={{ transform: `scaleX(${progress})` }} />
                </span>
                <span className="label">{SNIPPET}s</span>
              </div>
              {failed && (
                <p className="quiz-note" role="status">
                  The preview couldn’t play. You can still answer.
                </p>
              )}
              <ol className="quiz-options" aria-label="Which song is this?">
                {round.options.map((name, i) => {
                  const state = !picked
                    ? undefined
                    : name === round.answer
                      ? "correct"
                      : name === picked
                        ? "wrong"
                        : undefined;
                  return (
                    <li key={name}>
                      <button
                        type="button"
                        data-state={state}
                        aria-disabled={picked ? true : undefined}
                        onClick={() => choose(name)}
                      >
                        <span className="album-number">{pad(i + 1)}</span>
                        <span>{name}</span>
                        {state && (
                          <span className="label">
                            {state === "correct" ? "Correct" : "Your answer"}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="sr-only" role="status">
                {picked &&
                  (picked === round.answer
                    ? "Correct."
                    : `Not quite. It was ${round.answer}.`)}
              </p>
              {picked && (
                <button
                  type="button"
                  className="button secondary quiz-next"
                  onClick={next}
                  autoFocus
                >
                  {index + 1 >= rounds.length ? "See result" : "Next question"}{" "}
                  <Arrow />
                </button>
              )}
            </div>
          )}

          {done && won && (
            <div className="quiz-result">
              <p className="label">
                {pad(score)} / {pad(rounds.length)}
              </p>
              <h3 className="quiz-headline">
                <span className="mask-line">
                  <span>Unlocked.</span>
                </span>
              </h3>
              <p>
                Ten for ten. You know {album.title} as well as I do, so here’s
                what else I’m listening to.
              </p>
              <a
                className="button primary"
                href={prize()}
                target="_blank"
                rel="noopener noreferrer"
                autoFocus
              >
                Open my Spotify <Arrow direction="out" />
              </a>
            </div>
          )}
          {done && !won && (
            <div className="quiz-result">
              <p className="label">Result</p>
              <h3 className="quiz-headline">
                <span className="mask-line">
                  <span>
                    {pad(score)} / {pad(rounds.length)}.
                  </span>
                </span>
              </h3>
              <p>Ten out of ten unlocks something. Not this time.</p>
              <button
                type="button"
                className="button primary"
                onClick={restart}
                autoFocus
              >
                Try again
              </button>
            </div>
          )}
        </div>

        <div className="lightbox-nav quiz-foot">
          <span>Previews courtesy of Apple Music</span>
          {release && (
            <a
              className="text-link"
              href={release.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Listen on Apple Music <Arrow direction="out" />
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
