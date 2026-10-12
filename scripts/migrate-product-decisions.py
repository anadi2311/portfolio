#!/usr/bin/env python3
"""Convert **Product decision** markdown blocks into ProductDecisions slideshow MDX."""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENG = ROOT / "content" / "lessons" / "engineering"

BULLET_RE = (
    r"- \*\*(?:Used in|Where products use it|Prefer|Avoid|Use |Invest |Cost|Choose )[^\n]*\n"
)

# Multi-card: **Product decision** + optional intro + (**Title** + bullets)+
MULTI = re.compile(
    r"\*\*Product decision\*\*\n"
    r"(?:\n(?P<intro>(?!-\s|\*\*)[^\n]+)\n)?"
    r"(?P<cards>(?:\n\*\*(?!Product decision|Handoff)[^*\n]+?\*\*\n\n"
    r"(?:- \*\*(?:Used in|Prefer|Avoid)[^\n]*\n)+)+)",
    re.MULTILINE,
)

# Single-card: **Product decision** + blank + only bullets
SINGLE = re.compile(
    r"\*\*Product decision\*\*\n\n"
    r"(?P<body>(?:- \*\*(?:Used in|Prefer|Avoid)[^\n]*\n)+)",
    re.MULTILINE,
)


def title_from_prefer(body: str) -> str:
    m = re.search(r"^- \*\*Prefer (.+?) when:\*\*", body, re.MULTILINE)
    if m:
        raw = m.group(1).strip()
        # "a monolith" -> "Monolith"; "clear resources" -> "Clear resources"
        if raw.lower().startswith("a "):
            raw = raw[2:]
        if raw.lower().startswith("an "):
            raw = raw[3:]
        return raw[:1].upper() + raw[1:]
    m = re.search(r"^- \*\*Avoid (.+?) when:\*\*", body, re.MULTILINE)
    if m:
        raw = m.group(1).strip()
        return raw[:1].upper() + raw[1:]
    return "Decision"


def escape_attr(s: str) -> str:
    return s.replace('"', "&quot;")


def wrap_card(title: str, body: str) -> str:
    body = body.rstrip() + "\n"
    return (
        f'<ProductDecision title="{escape_attr(title)}">\n\n'
        f"{body}\n"
        f"</ProductDecision>\n"
    )


def wrap_deck(cards_md: str, intro: str | None = None) -> str:
    intro_attr = ""
    if intro:
        intro_attr = f' intro="{escape_attr(intro.strip())}"'
    return f"<ProductDecisions{intro_attr}>\n\n{cards_md}</ProductDecisions>\n"


def convert_multi(text: str) -> tuple[str, int]:
    count = 0

    def repl(m: re.Match[str]) -> str:
        nonlocal count
        intro = m.group("intro")
        cards_src = m.group("cards")
        parts = re.findall(
            r"\n\*\*(?P<title>[^*\n]+?)\*\*\n\n"
            r"(?P<body>(?:- \*\*(?:Used in|Prefer|Avoid)[^\n]*\n)+)",
            cards_src,
        )
        if not parts:
            return m.group(0)
        cards_md = "".join(wrap_card(title, body) for title, body in parts)
        count += 1
        return wrap_deck(cards_md, intro)

    return MULTI.sub(repl, text), count


def convert_single(text: str) -> tuple[str, int]:
    count = 0

    def repl(m: re.Match[str]) -> str:
        nonlocal count
        body = m.group("body")
        title = title_from_prefer(body)
        count += 1
        return wrap_deck(wrap_card(title, body))

    return SINGLE.sub(repl, text), count


def convert_file(path: Path) -> tuple[int, int]:
    original = path.read_text()
    if "<ProductDecisions" in original and "**Product decision**" not in original:
        return 0, 0
    text, n_multi = convert_multi(original)
    text, n_single = convert_single(text)
    if text != original:
        path.write_text(text)
    return n_multi, n_single


def main() -> int:
    paths = sorted(ENG.glob("*.mdx"))
    if len(sys.argv) > 1:
        paths = [Path(p) for p in sys.argv[1:]]
    total_m = total_s = 0
    for path in paths:
        m, s = convert_file(path)
        if m or s:
            print(f"{path.relative_to(ROOT)}: multi={m} single={s}")
        total_m += m
        total_s += s
    print(f"done multi={total_m} single={total_s}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
