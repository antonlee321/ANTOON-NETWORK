#!/usr/bin/env python3
"""Upsert archive data from the Records sheet in an Excel workbook."""
import argparse
import json
import re
import sys
from datetime import date, datetime
from pathlib import Path, PurePosixPath
from urllib.parse import urlparse

from openpyxl import load_workbook

TYPES = {"photo": "photos", "music": "music", "interview": "interviews", "stage": "stage"}
HEADERS = (
    "id", "type", "date", "title", "title_en", "tags", "tags_en",
    "source_name", "source_author", "url", "event", "event_en", "song", "song_en",
    "rights", "image", "alt", "alt_en", "note", "note_en",
    "number", "cover", "spotify", "youtube", "playlist", "subtitles",
)


def text(value):
    if isinstance(value, (date, datetime)):
        return value.strftime("%Y-%m-%d")
    return "" if value is None else str(value).strip()


def is_https(value):
    parsed = urlparse(value)
    return parsed.scheme == "https" and bool(parsed.netloc)


def is_image(value, root):
    if is_https(value):
        return True
    path = PurePosixPath(value)
    return (
        len(path.parts) > 1 and path.parts[0] == "assets"
        and not any(part.startswith(".") for part in path.parts)
        and (root / path).is_file()
    )


def apply_fields(row, previous):
    item = dict(previous)
    for key, value in row.items():
        if not value or key in {"source_name", "source_author"}:
            continue
        item[key] = [part.strip() for part in value.split("|") if part.strip()] if key in {"tags", "tags_en"} else value
    source = dict(item.get("source", {}))
    for column, key in (("source_name", "name"), ("source_author", "author")):
        if row.get(column):
            source[key] = row[column]
    item["source"] = source
    if item.get("number", "").isdigit():
        item["number"] = item["number"].zfill(2)
    return item


def validate(item, root):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,119}", item.get("id", "")):
        raise ValueError("id 只能用字母、数字、连字符、下划线，首字符须为字母或数字")
    kind = item.get("type")
    if kind not in TYPES:
        raise ValueError("type 必须是 photo / music / interview / stage")
    for key in ("title", "tags", "url"):
        if not item.get(key):
            raise ValueError(f"缺少 {key}")
    if not all(item["source"].get(key) for key in ("name", "author")):
        raise ValueError("请填写 source_name 和 source_author")
    if not is_https(item["url"]):
        raise ValueError("url 必须是 HTTPS 原链接")
    number = item.get("number")
    if number and (kind != "music" or not number.isdigit() or int(number) < 1):
        raise ValueError("number 仅用于音乐节目，须为正整数")
    if item.get("date"):
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", item["date"]):
            raise ValueError("date 必须用 YYYY-MM-DD")
        date.fromisoformat(item["date"])
    elif not number:
        raise ValueError("缺少 date，只有 TON-AIR 节目可留空")
    if kind == "stage" and (not item.get("event") or not item.get("song") or item.get("rights") not in {"official", "author-permission"}):
        raise ValueError("stage 须填写 event、song 和 rights（official 或 author-permission）")
    if kind == "photo" and (
        not item.get("event") or not item.get("alt") or not is_image(item.get("image", ""), root)
        or item.get("rights") not in {"licensed", "author-permission"}
    ):
        raise ValueError("photo 须填写活动、替代文字、有效图片及授权（licensed 或 author-permission）")
    if number and (not item.get("spotify") or not item.get("alt") or not is_image(item.get("cover", ""), root)):
        raise ValueError("TON-AIR 节目须填写 spotify、cover 和 alt")
    for key in ("spotify", "youtube", "playlist", "subtitles"):
        if item.get(key) and not is_https(item[key]):
            raise ValueError(f"{key} 必须是 HTTPS 链接")


def convert(workbook, root):
    grouped = {
        kind: json.loads((root / "data" / f"{filename}.json").read_text(encoding="utf-8"))
        for kind, filename in TYPES.items()
    }
    indexed = {item["id"]: item for items in grouped.values() for item in items}
    workbook = load_workbook(workbook, read_only=True, data_only=True)
    rows = workbook["Records"].iter_rows(values_only=True)
    columns = tuple(text(value) for value in next(rows))
    if columns not in (HEADERS, HEADERS[:-1]):
        raise ValueError("Records 表头与模板不符，请保留列名和顺序")
    changed = set()
    seen = set()
    for number, cells in enumerate(rows, start=2):
        row = {key: text(value) for key, value in zip(columns, cells)}
        if not any(row.values()):
            continue
        try:
            identifier = row.get("id", "")
            if not identifier or not row.get("type"):
                raise ValueError("请填写 id 和 type")
            if identifier in seen:
                raise ValueError(f"本工作簿内重复 ID：{identifier}")
            seen.add(identifier)
            existing = indexed.get(identifier, {})
            item = apply_fields(row, existing)
            if existing and item["type"] != existing["type"]:
                raise ValueError("已有 ID 的 type 不可修改")
            validate(item, root)
            indexed[identifier] = item
            changed.add(item["type"])
        except ValueError as error:
            raise ValueError(f"Records 第 {number} 行：{error}") from error

    episodes = [item["number"] for item in indexed.values() if item["type"] == "music" and item.get("number")]
    if len(set(episodes)) != len(episodes):
        raise ValueError("TON-AIR 的 number 不可重复")

    for kind in sorted(changed):
        items = [item for item in indexed.values() if item["type"] == kind]
        items.sort(key=lambda item: item["id"])
        items.sort(key=lambda item: item.get("date", ""), reverse=True)
        if kind == "music":
            items.sort(key=lambda item: (not item.get("number"), int(item.get("number") or 0)))
        path = root / "data" / f"{TYPES[kind]}.json"
        staged = path.with_suffix(".json.tmp")
        staged.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        staged.replace(path)
        print(f"{path.relative_to(root)} 更新完成，共 {len(items)} 条")
    print(f"本次读取 {len(seen)} 行。")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path, help="Excel 模板或已填示例")
    parser.add_argument("--site", type=Path, default=Path(__file__).resolve().parents[1], help="要更新的网站目录")
    args = parser.parse_args()
    try:
        convert(args.workbook, args.site.resolve())
    except (KeyError, OSError, ValueError, StopIteration) as error:
        print(f"转换失败：{error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
