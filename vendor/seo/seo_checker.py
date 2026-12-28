#!/usr/bin/env python3
"""SEO Meta Checker - Zero-dependency CLI tool to audit URLs and HTML files."""

from __future__ import annotations

import argparse
import gzip
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import sys
from typing import Dict, List, Optional, Sequence, Tuple
import urllib.error
import urllib.parse
import urllib.request

USER_AGENT = "seo-meta-checker/1.0 (+https://github.com/serkangkk/seo-meta-checker)"

TRACKED_META_KEYS = {
    "description",
    "robots",
    "viewport",
    "og:title",
    "og:description",
    "og:image",
    "og:url",
    "og:type",
    "twitter:card",
    "twitter:title",
    "twitter:description",
    "twitter:image",
}

ANSI_RESET = "\033[0m"
ANSI_BOLD = "\033[1m"
ANSI_GREEN = "\033[32m"
ANSI_YELLOW = "\033[33m"
ANSI_RED = "\033[31m"
ANSI_CYAN = "\033[36m"

_WHITESPACE_RE = re.compile(r"\s+")
_CHARSET_RE = re.compile(r"charset=([^\s;\"']+)", re.IGNORECASE)


def _collapse_ws(text: str) -> str:
    return _WHITESPACE_RE.sub(" ", text).strip()


def normalize_url(target: str) -> str:
    """Ensure a URL target has an HTTP(S) scheme."""
    cleaned = target.strip()
    if not cleaned:
        raise ValueError("URL target cannot be empty.")
    parsed = urllib.parse.urlparse(cleaned)
    if parsed.scheme in ("http", "https"):
        return cleaned
    if parsed.scheme:
        raise ValueError(f"Unsupported URL scheme: {parsed.scheme}")
    return f"https://{cleaned}"


def _extract_charset(content_type: str) -> str:
    match = _CHARSET_RE.search(content_type or "")
    if match:
        return match.group(1).strip()
    return "utf-8"


def fetch_url(url: str, timeout: float = 10.0) -> Tuple[str, int, str]:
    """Fetch a URL, follow redirects, handle gzip, and return (final_url, status, html)."""
    normalized = normalize_url(url)
    req = urllib.request.Request(
        normalized,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
            "Accept-Encoding": "gzip",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read()
        encoding = (resp.headers.get("Content-Encoding") or "").lower()
        if "gzip" in encoding:
            raw = gzip.decompress(raw)
        charset = _extract_charset(resp.headers.get("Content-Type") or "")
        try:
            html = raw.decode(charset, errors="replace")
        except LookupError:
            html = raw.decode("utf-8", errors="replace")
        final_url = resp.geturl() or normalized
        status = getattr(resp, "status", None) or resp.getcode()
        return final_url, int(status), html


class SEOHtmlParser(HTMLParser):
    """HTML parser extracting core SEO, Open Graph, Twitter, heading, and image metadata."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.lang: Optional[str] = None
        self.meta: Dict[str, str] = {}
        self.canonical: Optional[str] = None
        self.h1_list: List[str] = []
        self.h2_count: int = 0
        self.img_total: int = 0
        self.img_missing_alt: int = 0

        self._in_title = False
        self._title_parts: List[str] = []
        self._title_captured = False

        self._h1_depth = 0
        self._current_h1_parts: List[str] = []

        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        tag_lower = tag.lower()
        attr_map = {k.lower(): (v if v is not None else "") for k, v in attrs}

        if tag_lower in ("script", "style"):
            self._skip_depth += 1
            return

        if tag_lower == "html" and self.lang is None:
            lang_val = _collapse_ws(attr_map.get("lang", ""))
            if lang_val:
                self.lang = lang_val

        elif tag_lower == "title" and not self._title_captured and self._skip_depth == 0:
            self._in_title = True

        elif tag_lower == "meta":
            key = (attr_map.get("name") or attr_map.get("property") or "").strip().lower()
            content = _collapse_ws(attr_map.get("content", ""))
            if key in TRACKED_META_KEYS and key not in self.meta and content:
                self.meta[key] = content

        elif tag_lower == "link":
            rel_tokens = {tok.lower() for tok in attr_map.get("rel", "").split()}
            if "canonical" in rel_tokens and self.canonical is None:
                href = _collapse_ws(attr_map.get("href", ""))
                if href:
                    self.canonical = href

        elif tag_lower == "h1":
            if self._h1_depth == 0:
                self._current_h1_parts = []
            self._h1_depth += 1

        elif tag_lower == "h2":
            self.h2_count += 1

        elif tag_lower == "img":
            self.img_total += 1
            has_alt = any(k.lower() == "alt" for k, _ in attrs)
            if not has_alt:
                self.img_missing_alt += 1

    def handle_endtag(self, tag: str) -> None:
        tag_lower = tag.lower()

        if tag_lower in ("script", "style") and self._skip_depth > 0:
            self._skip_depth -= 1
            return

        if tag_lower == "title" and self._in_title:
            self._in_title = False
            self._title_captured = True

        elif tag_lower == "h1" and self._h1_depth > 0:
            self._h1_depth -= 1
            if self._h1_depth == 0:
                text = _collapse_ws("".join(self._current_h1_parts))
                if text:
                    self.h1_list.append(text)
                self._current_h1_parts = []

    def handle_data(self, data: str) -> None:
        if self._skip_depth > 0:
            return
        if self._in_title:
            self._title_parts.append(data)
        if self._h1_depth > 0:
            self._current_h1_parts.append(data)

    @property
    def title(self) -> Optional[str]:
        text = _collapse_ws("".join(self._title_parts))
        return text or None


def parse_html(html: str) -> Dict[str, object]:
    """Parse an HTML string and return extracted SEO metadata."""
    parser = SEOHtmlParser()
    parser.feed(html)
    parser.close()
    return {
        "lang": parser.lang,
        "title": parser.title,
        "meta": parser.meta,
        "canonical": parser.canonical,
        "h1": parser.h1_list,
        "h2_count": parser.h2_count,
        "img_total": parser.img_total,
        "img_missing_alt": parser.img_missing_alt,
    }


def _compute_grade(score: int) -> str:
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    if score >= 60:
        return "C"
    if score >= 40:
        return "D"
    return "F"


def _make_check(name: str, status: str, score: int, max_score: int, detail: str) -> Dict[str, object]:
    return {
        "name": name,
        "status": status,
        "score": score,
        "max_score": max_score,
        "detail": detail,
    }


def audit_html(html: str, source: str, status_code: Optional[int] = None) -> Dict[str, object]:
    """Run weighted SEO checks on an HTML document and return a structured report."""
    parsed = parse_html(html)
    meta: Dict[str, str] = parsed["meta"]  # type: ignore[assignment]
    title: Optional[str] = parsed["title"]  # type: ignore[assignment]
    canonical: Optional[str] = parsed["canonical"]  # type: ignore[assignment]
    lang: Optional[str] = parsed["lang"]  # type: ignore[assignment]
    h1_list: List[str] = parsed["h1"]  # type: ignore[assignment]
    img_total: int = parsed["img_total"]  # type: ignore[assignment]
    img_missing_alt: int = parsed["img_missing_alt"]  # type: ignore[assignment]

    checks: List[Dict[str, object]] = []

    # 1. Title (15)
    if not title:
        checks.append(_make_check("Title", "FAIL", 0, 15, "Missing <title> tag."))
    elif 30 <= len(title) <= 60:
        checks.append(_make_check("Title", "PASS", 15, 15, f"{len(title)} chars (ideal 30-60): \"{title}\""))
    else:
        checks.append(_make_check("Title", "WARN", 8, 15, f"{len(title)} chars (ideal 30-60): \"{title}\""))

    # 2. Meta Description (15)
    desc = meta.get("description")
    if not desc:
        checks.append(_make_check("Meta Description", "FAIL", 0, 15, "Missing meta description."))
    elif 120 <= len(desc) <= 160:
        checks.append(_make_check("Meta Description", "PASS", 15, 15, f"{len(desc)} chars (ideal 120-160)."))
    else:
        checks.append(_make_check("Meta Description", "WARN", 8, 15, f"{len(desc)} chars (ideal 120-160)."))

    # 3. H1 Heading (15)
    h1_count = len(h1_list)
    if h1_count == 1:
        checks.append(_make_check("H1 Heading", "PASS", 15, 15, f"1 H1 found: \"{h1_list[0]}\""))
    elif h1_count == 0:
        checks.append(_make_check("H1 Heading", "FAIL", 0, 15, "No non-empty <h1> tag found."))
    else:
        checks.append(_make_check("H1 Heading", "WARN", 8, 15, f"{h1_count} H1 tags found (recommended: 1)."))

    # 4. Canonical URL (10)
    if canonical:
        checks.append(_make_check("Canonical URL", "PASS", 10, 10, canonical))
    else:
        checks.append(_make_check("Canonical URL", "WARN", 0, 10, "Missing <link rel=\"canonical\">."))

    # 5. Viewport Meta (10)
    viewport = meta.get("viewport")
    if viewport:
        checks.append(_make_check("Viewport Meta", "PASS", 10, 10, viewport))
    else:
        checks.append(_make_check("Viewport Meta", "FAIL", 0, 10, "Missing meta viewport tag."))

    # 6. HTML Lang (5)
    if lang:
        checks.append(_make_check("HTML Lang", "PASS", 5, 5, f"lang=\"{lang}\""))
    else:
        checks.append(_make_check("HTML Lang", "WARN", 0, 5, "Missing lang attribute on <html>."))

    # 7. Robots Meta (5)
    robots = meta.get("robots", "")
    if "noindex" in robots.lower():
        checks.append(_make_check("Robots Meta", "WARN", 0, 5, f"Indexing blocked: \"{robots}\""))
    elif robots:
        checks.append(_make_check("Robots Meta", "PASS", 5, 5, robots))
    else:
        checks.append(_make_check("Robots Meta", "PASS", 5, 5, "Not set (indexable by default)."))

    # 8. Open Graph (15)
    og_keys = ("og:title", "og:description", "og:image")
    present_og = [k for k in og_keys if meta.get(k)]
    missing_og = [k for k in og_keys if not meta.get(k)]
    if len(present_og) == 3:
        checks.append(_make_check("Open Graph", "PASS", 15, 15, "All core OG tags present (title, description, image)."))
    elif present_og:
        checks.append(_make_check("Open Graph", "WARN", 8, 15, f"Missing: {', '.join(missing_og)}."))
    else:
        checks.append(_make_check("Open Graph", "FAIL", 0, 15, "Missing og:title, og:description, and og:image."))

    # 9. Twitter Card (5)
    twitter_card = meta.get("twitter:card")
    if twitter_card:
        checks.append(_make_check("Twitter Card", "PASS", 5, 5, f"twitter:card=\"{twitter_card}\""))
    else:
        checks.append(_make_check("Twitter Card", "WARN", 0, 5, "Missing twitter:card meta tag."))

    # 10. Image Alt Text (5)
    if img_missing_alt == 0:
        detail = "No <img> tags found." if img_total == 0 else f"All {img_total} image(s) have alt attributes."
        checks.append(_make_check("Image Alt Text", "PASS", 5, 5, detail))
    else:
        checks.append(
            _make_check(
                "Image Alt Text",
                "WARN",
                2,
                5,
                f"{img_missing_alt} of {img_total} image(s) missing alt attribute.",
            )
        )

    score = sum(int(c["score"]) for c in checks)  # type: ignore[arg-type]
    max_score = sum(int(c["max_score"]) for c in checks)  # type: ignore[arg-type]
    summary = {
        "pass": sum(1 for c in checks if c["status"] == "PASS"),
        "warn": sum(1 for c in checks if c["status"] == "WARN"),
        "fail": sum(1 for c in checks if c["status"] == "FAIL"),
    }

    return {
        "source": source,
        "status_code": status_code,
        "score": score,
        "max_score": max_score,
        "grade": _compute_grade(score),
        "summary": summary,
        "checks": checks,
        "metadata": parsed,
    }


def _should_use_color(no_color: bool) -> bool:
    if no_color or os.environ.get("NO_COLOR"):
        return False
    return sys.stdout.isatty()


def _colorize(text: str, color: str, enabled: bool) -> str:
    if not enabled:
        return text
    return f"{color}{text}{ANSI_RESET}"


def format_report(report: Dict[str, object], use_color: bool = False) -> str:
    """Format an audit report as clean ASCII text suitable for any terminal."""
    lines: List[str] = []
    source = str(report["source"])
    status_code = report["status_code"]
    score = int(report["score"])  # type: ignore[arg-type]
    max_score = int(report["max_score"])  # type: ignore[arg-type]
    grade = str(report["grade"])
    summary: Dict[str, int] = report["summary"]  # type: ignore[assignment]
    checks: List[Dict[str, object]] = report["checks"]  # type: ignore[assignment]

    header = f"Target : {source}"
    if status_code is not None:
        header += f" (HTTP {status_code})"
    lines.append(_colorize(header, ANSI_CYAN, use_color))

    grade_color = ANSI_GREEN if score >= 75 else (ANSI_YELLOW if score >= 50 else ANSI_RED)
    score_line = f"Score  : {score}/{max_score} (Grade {grade})"
    lines.append(_colorize(score_line, f"{ANSI_BOLD}{grade_color}", use_color))
    lines.append(
        f"Summary: {summary['pass']} pass | {summary['warn']} warn | {summary['fail']} fail"
    )
    lines.append("-" * 64)

    for check in checks:
        status = str(check["status"])
        tag = f"[{status}]"
        if status == "PASS":
            tag = _colorize(tag, ANSI_GREEN, use_color)
        elif status == "WARN":
            tag = _colorize(tag, ANSI_YELLOW, use_color)
        else:
            tag = _colorize(tag, ANSI_RED, use_color)

        name = str(check["name"]).ljust(17)
        pts = f"({check['score']}/{check['max_score']})".rjust(7)
        detail = str(check["detail"])
        lines.append(f"{tag} {name} {pts}  {detail}")

    return "\n".join(lines)


def build_parser() -> argparse.ArgumentParser:
    """Create the CLI argument parser."""
    parser = argparse.ArgumentParser(
        prog="seo-meta-checker",
        description="Audit URLs or local HTML files for core SEO, Open Graph, and meta tags.",
    )
    parser.add_argument(
        "targets",
        nargs="+",
        help="One or more URLs (e.g. example.com) or local HTML file paths.",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        dest="as_json",
        help="Output audit report(s) as JSON.",
    )
    parser.add_argument(
        "--timeout",
        type=float,
        default=10.0,
        help="HTTP request timeout in seconds (default: 10).",
    )
    parser.add_argument(
        "--min-score",
        type=int,
        default=None,
        help="Exit with code 1 if any target scores below this threshold (0-100).",
    )
    parser.add_argument(
        "--no-color",
        action="store_true",
        help="Disable ANSI color output.",
    )
    return parser


def _audit_target(target: str, timeout: float) -> Dict[str, object]:
    path = Path(target)
    if path.exists() and path.is_file():
        html = path.read_text(encoding="utf-8", errors="replace")
        return audit_html(html, source=str(path.resolve()), status_code=None)
    final_url, status_code, html = fetch_url(target, timeout=timeout)
    return audit_html(html, source=final_url, status_code=status_code)


def main(argv: Optional[Sequence[str]] = None) -> int:
    """CLI entry point."""
    parser = build_parser()
    args = parser.parse_args(argv)

    reports: List[Dict[str, object]] = []
    errors: List[str] = []

    for target in args.targets:
        try:
            reports.append(_audit_target(target, timeout=args.timeout))
        except (urllib.error.URLError, TimeoutError, OSError, ValueError) as exc:
            errors.append(f"{target}: {exc}")

    if args.as_json:
        if reports:
            payload: object = reports[0] if len(reports) == 1 else reports
            print(json.dumps(payload, indent=2, ensure_ascii=False))
        for err in errors:
            print(f"[ERROR] {err}", file=sys.stderr)
    else:
        use_color = _should_use_color(args.no_color)
        for idx, report in enumerate(reports):
            if idx > 0:
                print()
            print(format_report(report, use_color=use_color))
        for err in errors:
            print(f"[ERROR] {err}", file=sys.stderr)

    if errors:
        return 1

    if args.min_score is not None:
        if any(int(r["score"]) < args.min_score for r in reports):  # type: ignore[arg-type]
            return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
