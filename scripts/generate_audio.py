#!/usr/bin/env python3
"""Extract all English words/phrases/sentences from public/english/**/*.html
and generate offline US English MP3 files (female & male) with 1000ms leading silence.
"""

from __future__ import annotations

import argparse
import asyncio
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

try:
    import edge_tts
except ImportError:
    print("Error: edge-tts is not installed. Run: pip install edge-tts", file=sys.stderr)
    sys.exit(1)

# Allow static_ffmpeg fallback if system ffmpeg is not on PATH
if not shutil.which("ffmpeg"):
    try:
        import static_ffmpeg  # type: ignore

        static_ffmpeg.add_paths()
    except ImportError:
        pass


ROOT = Path(__file__).resolve().parent.parent
HTML_GLOB = str(ROOT / "public" / "english" / "**" / "*.html")
AUDIO_DIR = ROOT / "public" / "audio"

VOICES = {
    "female": "en-US-AriaNeural",
    "male": "en-US-AndrewNeural",
}


def to_audio_slug(text: str) -> str:
    """Normalize English text into an offline MP3 filename slug matching JS toAudioSlug()."""
    normalized = unicodedata.normalize("NFKD", str(text or ""))
    ascii_ish = "".join(ch for ch in normalized if not unicodedata.combining(ch))
    lowered = ascii_ish.lower()
    no_quotes = re.sub(r"['’`]", "", lowered)
    dashed = re.sub(r"[^a-z0-9]+", "-", no_quotes)
    return dashed.strip("-")


def parse_js_array(raw: str) -> list:
    """Parse a JSON or JS object-literal array safely."""
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        out = subprocess.check_output(
            ["node", "-e", f"console.log(JSON.stringify({raw}))"],
            text=True,
        )
        return json.loads(out)


def clean_tts_text(text: str) -> str:
    """Clean display text for natural TTS while preserving exact spoken words."""
    t = re.sub(r"\s+", " ", str(text or "")).strip()
    # Replace dialogue em-dash separator with a short pause comma/period
    t = t.replace(" — ", ". ")
    return t


def extract_all_entries() -> dict[str, str]:
    """Scan all HTML files in public/english/** and return {slug: text}."""
    candidates: dict[str, list[str]] = {}

    def register(text: str) -> None:
        cleaned = re.sub(r"\s+", " ", str(text or "")).strip()
        if not cleaned:
            return
        slug = to_audio_slug(cleaned)
        if not slug:
            return
        candidates.setdefault(slug, []).append(cleaned)

    html_files = sorted(glob.glob(HTML_GLOB, recursive=True))
    for html_path in html_files:
        content = Path(html_path).read_text(encoding="utf-8")

        # 1. Standard unit lessons: ITEMS, BODY_PARTS, COLORS, HOBBIES
        unit_match = re.search(
            r"const\s+(?:ITEMS|BODY_PARTS|COLORS|HOBBIES)\s*=\s*(\[[\s\S]*?\]);",
            content,
        )
        if unit_match:
            arr = parse_js_array(unit_match.group(1))
            is_body = "Where is your" in content
            for item in arr:
                en = item.get("en", "")
                register(en)
                register(item.get("sentEn", ""))
                if en:
                    register(f"Where is your {en}?" if is_body else f"Find {en}")

        # 2. 4-in-1 reinforcement lessons: DATA
        data_match = re.search(r"const\s+DATA\s*=\s*(\[[\s\S]*?\]);", content)
        if data_match:
            for topic in parse_js_array(data_match.group(1)):
                for day in topic.get("days", []):
                    for item in day:
                        register(item.get("w", ""))
                        register(item.get("sent", ""))
                        for rel in item.get("related", []):
                            register(rel.get("w", ""))

        # 3. Interactive workbooks (SBT): UNITS
        units_match = re.search(r"const\s+UNITS\s*=\s*(\[[\s\S]*?\]);", content)
        if units_match:
            for unit in parse_js_array(units_match.group(1)):
                for item in unit.get("words", []):
                    register(item.get("w", ""))
                for puzzle in unit.get("puzzles", []):
                    register(puzzle.get("full", ""))
                for sentence in unit.get("sentences", []):
                    words = sentence.get("words", [])
                    for w in words:
                        register(w)
                    if words:
                        register(" ".join(words))
                for q in unit.get("read", []):
                    filled = str(q.get("q", "")).replace("___", str(q.get("ans", "")))
                    register(filled)

    # Pick the cleanest surface form for each slug (prefer capitalized / no trailing comma/question if word)
    chosen: dict[str, str] = {}
    for slug, forms in sorted(candidates.items()):
        best = min(
            forms,
            key=lambda s: (
                1 if s.endswith((",", "!", "?")) else 0,
                0 if s[0].isupper() else 1,
                len(s),
                s,
            ),
        )
        chosen[slug] = clean_tts_text(best)
    return chosen


async def synthesize_one(
    sem: asyncio.Semaphore,
    ffmpeg_bin: str,
    gender: str,
    voice: str,
    slug: str,
    text: str,
    out_path: Path,
    tmp_dir: Path,
    overwrite: bool = False,
) -> tuple[str, str, bool, str]:
    if not overwrite and out_path.exists() and out_path.stat().st_size > 0:
        return (gender, slug, True, "cached")

    async with sem:
        raw_mp3 = tmp_dir / f"{gender}_{slug}.mp3"
        tmp_out = tmp_dir / f"{gender}_{slug}_padded.mp3"
        last_err = ""
        for attempt in range(1, 5):
            try:
                communicate = edge_tts.Communicate(text, voice)
                await communicate.save(str(raw_mp3))
                if not raw_mp3.exists() or raw_mp3.stat().st_size == 0:
                    raise RuntimeError("edge-tts produced empty output")

                proc = await asyncio.create_subprocess_exec(
                    ffmpeg_bin,
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(raw_mp3),
                    "-af",
                    "adelay=1000|1000",
                    "-ac",
                    "1",
                    "-c:a",
                    "libmp3lame",
                    "-b:a",
                    "40k",
                    str(tmp_out),
                    stdout=asyncio.subprocess.PIPE,
                    stderr=asyncio.subprocess.PIPE,
                )
                _, stderr = await proc.communicate()
                if proc.returncode != 0 or not tmp_out.exists() or tmp_out.stat().st_size == 0:
                    raise RuntimeError(f"ffmpeg failed: {stderr.decode(errors='replace')}")

                out_path.parent.mkdir(parents=True, exist_ok=True)
                shutil.move(str(tmp_out), str(out_path))
                raw_mp3.unlink(missing_ok=True)
                return (gender, slug, True, "generated")
            except Exception as exc:
                last_err = str(exc)
                raw_mp3.unlink(missing_ok=True)
                tmp_out.unlink(missing_ok=True)
                await asyncio.sleep(min(2**attempt, 8))
        return (gender, slug, False, last_err)


async def run_generation(
    entries: dict[str, str],
    concurrency: int,
    overwrite: bool,
    limit: int | None = None,
) -> int:
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        print("Error: ffmpeg not found on PATH and static-ffmpeg unavailable.", file=sys.stderr)
        return 1

    items = list(entries.items())
    if limit is not None:
        items = items[:limit]

    sem = asyncio.Semaphore(concurrency)
    for gender in VOICES:
        (AUDIO_DIR / gender).mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="blogv2_tts_") as tmp:
        tmp_dir = Path(tmp)
        tasks = [
            synthesize_one(
                sem=sem,
                ffmpeg_bin=ffmpeg_bin,
                gender=gender,
                voice=voice,
                slug=slug,
                text=text,
                out_path=AUDIO_DIR / gender / f"{slug}.mp3",
                tmp_dir=tmp_dir,
                overwrite=overwrite,
            )
            for slug, text in items
            for gender, voice in VOICES.items()
        ]

        total = len(tasks)
        done = 0
        generated = 0
        cached = 0
        failures: list[tuple[str, str, str]] = []

        for coro in asyncio.as_completed(tasks):
            gender, slug, ok, status = await coro
            done += 1
            if ok:
                if status == "generated":
                    generated += 1
                else:
                    cached += 1
            else:
                failures.append((gender, slug, status))
            if done % 100 == 0 or done == total:
                print(
                    f"[{done}/{total}] generated={generated} cached={cached} failed={len(failures)}",
                    flush=True,
                )

    if failures:
        print("Failures:", file=sys.stderr)
        for g, s, err in failures[:20]:
            print(f"  {g}/{s}: {err}", file=sys.stderr)
        return 1
    return 0


def verify_completeness(entries: dict[str, str]) -> int:
    missing: list[str] = []
    for slug in sorted(entries):
        for gender in VOICES:
            p = AUDIO_DIR / gender / f"{slug}.mp3"
            if not p.exists() or p.stat().st_size == 0:
                missing.append(f"{gender}/{slug}.mp3")
    if missing:
        print(f"Missing {len(missing)} MP3 files (first 10): {missing[:10]}", file=sys.stderr)
        return 1
    print(f"Verified 100% completeness: {len(entries)} slugs x 2 voices = {len(entries) * 2} MP3 files.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate offline US English MP3 files with 1s leading silence.")
    parser.add_argument("--concurrency", type=int, default=8, help="Concurrent edge-tts + ffmpeg jobs")
    parser.add_argument("--overwrite", action="store_true", help="Regenerate existing MP3 files")
    parser.add_argument("--limit", type=int, default=None, help="Only process first N slugs (testing)")
    parser.add_argument("--check-only", action="store_true", help="Only extract and verify existing MP3 files")
    args = parser.parse_args()

    entries = extract_all_entries()
    print(f"Extracted {len(entries)} unique English slugs from {HTML_GLOB}")

    if args.check_only:
        return verify_completeness(entries)

    rc = asyncio.run(
        run_generation(
            entries=entries,
            concurrency=args.concurrency,
            overwrite=args.overwrite,
            limit=args.limit,
        )
    )
    if rc != 0:
        return rc
    if args.limit is None:
        return verify_completeness(entries)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
