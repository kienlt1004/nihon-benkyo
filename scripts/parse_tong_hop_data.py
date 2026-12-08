#!/usr/bin/env python3
"""
Parse comprehensive N5-N4-N3 Vocabulary & Grammar markdown files into clean JSON datasets
served from /public/data/ for fast lazy loading.
"""
import html
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOCAB_MD = ROOT / "public/assets/aistudio/Tong-hop-tu-vung-N5-N4-N3_6d12e572.md"
GRAMMAR_MD = ROOT / "public/assets/aistudio/Tong-hop-ngu-phap-N5-N4-N3_ea73cd8f.md"
OUT_DIR = ROOT / "public/data"


def unescape_md(text: str) -> str:
    text = html.unescape(text)
    text = re.sub(r"\\([\[\]\{\}\-\+\!\*\_])", r"\1", text)
    # Clean trailing double-spaces markdown linebreaks per line
    lines = [line.rstrip() for line in text.splitlines()]
    return "\n".join(lines).strip()


def parse_examples(raw: str) -> list[dict[str, str]]:
    if not raw:
        return []
    # Split numbered items like "1. ... \n → ..."
    parts = re.split(r"(?:^|\n)(?=\d+\.\s+)", raw.strip())
    results: list[dict[str, str]] = []
    for part in parts:
        part = part.strip()
        if not part:
            continue
        # Remove leading "1. "
        part = re.sub(r"^\d+\.\s+", "", part)
        # Split JP and Vietnamese translation marked by →
        if "\n" in part:
            lines = [l.strip() for l in part.splitlines() if l.strip()]
            jp_lines = []
            vi_lines = []
            in_vi = False
            for line in lines:
                if line.startswith("→"):
                    in_vi = True
                    vi_lines.append(line.lstrip("→").strip())
                elif in_vi:
                    vi_lines.append(line)
                else:
                    jp_lines.append(line)
            jp = " ".join(jp_lines).strip()
            vi = " ".join(vi_lines).strip()
            item: dict[str, str] = {"jp": jp}
            if vi:
                item["vi"] = vi
            results.append(item)
        else:
            if "→" in part:
                jp_part, vi_part = part.split("→", 1)
                item = {"jp": jp_part.strip()}
                if vi_part.strip():
                    item["vi"] = vi_part.strip()
                results.append(item)
            else:
                results.append({"jp": part})
    return results


def parse_vocab() -> list[dict]:
    text = VOCAB_MD.read_text(encoding="utf-8")
    sections = re.split(r"\n(?=## (?:N5|N4|N3)\b)", text)
    items: list[dict] = []

    for sec in sections[1:]:
        level_match = re.match(r"## (N[345])\b", sec.strip())
        if not level_match:
            continue
        level = level_match.group(1)

        cat_blocks = re.split(r"\n(?=### (?!\d+\. ))", sec)
        for cb in cat_blocks[1:]:
            cat_line = cb.splitlines()[0].strip()
            cat_m = re.match(r"^### (.+?)\s*\(\d+\)$", cat_line)
            category = cat_m.group(1).strip() if cat_m else cat_line.replace("### ", "").strip()

            blocks = re.split(r"\n(?=### \d+\. )", cb)
            for b in blocks[1:]:
                lines = b.splitlines()
                title_m = re.match(r"^### (\d+)\.\s*(.+)$", lines[0].strip())
                if not title_m:
                    continue
                num = int(title_m.group(1))
                word = unescape_md(title_m.group(2))

                fields: dict[str, str] = {}
                cur_field: str | None = None
                buf: list[str] = []
                for line in lines[1:]:
                    fm = re.match(r"^\*\*(.+?)\*\*$", line.strip())
                    if fm:
                        if cur_field is not None:
                            fields[cur_field] = unescape_md("\n".join(buf))
                        cur_field = fm.group(1)
                        buf = []
                    else:
                        buf.append(line.rstrip())
                if cur_field is not None:
                    fields[cur_field] = unescape_md("\n".join(buf))

                entry: dict = {
                    "id": f"{level}-{num}",
                    "level": level,
                    "category": category,
                    "word": word,
                    "meaning": fields.get("Nghĩa", ""),
                }
                if fields.get("Cách đọc"):
                    entry["reading"] = fields["Cách đọc"]
                if fields.get("Nhóm ĐT"):
                    entry["verbGroup"] = fields["Nhóm ĐT"]
                if fields.get("Tự / Tha"):
                    entry["transitivity"] = fields["Tự / Tha"]
                if fields.get("Cặp tự ⇄ tha"):
                    entry["pair"] = fields["Cặp tự ⇄ tha"]
                if fields.get("Ví dụ"):
                    parsed_ex = parse_examples(fields["Ví dụ"])
                    if parsed_ex:
                        entry["examples"] = parsed_ex
                if fields.get("Nguồn trong app"):
                    entry["source"] = fields["Nguồn trong app"]
                if fields.get("Từ loại theo"):
                    entry["posSource"] = fields["Từ loại theo"]

                items.append(entry)
    return items


def parse_grammar() -> list[dict]:
    text = GRAMMAR_MD.read_text(encoding="utf-8")
    sections = re.split(r"\n(?=## (?:N5|N4|N3)\b)", text)
    items: list[dict] = []

    for sec in sections[1:]:
        level_match = re.match(r"## (N[345])\b", sec.strip())
        if not level_match:
            continue
        level = level_match.group(1)

        blocks = re.split(r"\n(?=### \d+\. )", sec)
        for b in blocks[1:]:
            lines = b.splitlines()
            title_m = re.match(r"^### (\d+)\.\s*(.+)$", lines[0].strip())
            if not title_m:
                continue
            num = int(title_m.group(1))
            pattern = unescape_md(title_m.group(2))

            fields: dict[str, str] = {}
            cur_field: str | None = None
            buf: list[str] = []
            for line in lines[1:]:
                fm = re.match(r"^\*\*(.+?)\*\*$", line.strip())
                if fm:
                    if cur_field is not None:
                        fields[cur_field] = unescape_md("\n".join(buf))
                    cur_field = fm.group(1)
                    buf = []
                else:
                    buf.append(line.rstrip())
            if cur_field is not None:
                fields[cur_field] = unescape_md("\n".join(buf))

            entry: dict = {
                "id": f"{level}-{num}",
                "level": level,
                "number": num,
                "pattern": pattern,
                "meaning": fields.get("Nghĩa", ""),
                "examples": parse_examples(fields.get("Ví dụ", "")),
            }
            if fields.get("Cấu trúc (cách ghép)"):
                entry["structure"] = fields["Cấu trúc (cách ghép)"]
            if fields.get("Giải thích"):
                entry["explanation"] = fields["Giải thích"]
            if fields.get("Cách dùng"):
                entry["usage"] = fields["Cách dùng"]
            if fields.get("Lỗi hay sai"):
                entry["mistakes"] = fields["Lỗi hay sai"]
            if fields.get("Lưu ý khi dùng"):
                entry["notes"] = fields["Lưu ý khi dùng"]
            if fields.get("So sánh mẫu gần nghĩa"):
                entry["comparison"] = fields["So sánh mẫu gần nghĩa"]
            if fields.get("Mẹo nhớ"):
                entry["mnemonic"] = fields["Mẹo nhớ"]
            if fields.get("Bài"):
                entry["lesson"] = fields["Bài"]
            if fields.get("Nguồn"):
                entry["source"] = fields["Nguồn"]
            if fields.get("Phần nháp AI"):
                entry["aiDraftFields"] = fields["Phần nháp AI"]

            items.append(entry)
    return items


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    vocab = parse_vocab()
    grammar = parse_grammar()

    vocab_path = OUT_DIR / "tong-hop-tu-vung.json"
    grammar_path = OUT_DIR / "tong-hop-ngu-phap.json"

    vocab_path.write_text(json.dumps(vocab, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    grammar_path.write_text(json.dumps(grammar, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(f"Vocab items: {len(vocab)} -> {vocab_path} ({vocab_path.stat().st_size / 1024:.1f} KB)")
    print(f"Grammar items: {len(grammar)} -> {grammar_path} ({grammar_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
