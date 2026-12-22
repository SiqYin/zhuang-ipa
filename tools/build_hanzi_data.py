#!/usr/bin/env python3
"""Build data/hanzi.js (Han / Sawndip character → Zhuang reading).

Usage:
    python tools/build_hanzi_data.py

Sources (pinned commits):
  - DracoLoong/sawndip-tables — 方塊壯字單字碼表 (GPL-3.0)
  - laubonghaudoi/Chinese_Rime — sawndip.dict.yaml, 古壯字拼音輸入法碼表 (CC-BY-4.0)
  - BYVoid/OpenCC — STCharacters / TSCharacters / HKVariants / TWVariants (Apache-2.0)

The merged table maps each character to one or more Latin Zhuang readings.
Simplified / traditional / regional variant fallbacks are resolved offline via
OpenCC equivalence classes, and stored for characters absent from the reading
table. Only properly licensed sources are used.
"""
import collections
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.cache')
OUT = os.path.join(ROOT, 'data', 'hanzi.js')

DRACO_COMMIT = '3bb482909f3491d0cb693f6e51ba5555b96bffc5'
RIME_COMMIT = '1f0f49aac8bf25c4381913aafa23e58894e493c6'
OPENCC_COMMIT = 'ec6a0947a51c946bfa3daac25015bf91fba94cf1'

SOURCES = {
    'sawndip-table.txt': (
        'https://raw.githubusercontent.com/DracoLoong/sawndip-tables/'
        + DRACO_COMMIT + '/Sawndip-table_2026-01-11-2205.txt'
    ),
    'sawndip.dict.yaml': (
        'https://raw.githubusercontent.com/laubonghaudoi/Chinese_Rime/'
        + RIME_COMMIT + '/download/'
        + urllib.parse.quote('域外方音/古壯字/sawndip.dict.yaml')
    ),
    'STCharacters.txt': (
        'https://raw.githubusercontent.com/BYVoid/OpenCC/'
        + OPENCC_COMMIT + '/data/dictionary/STCharacters.txt'
    ),
    'TSCharacters.txt': (
        'https://raw.githubusercontent.com/BYVoid/OpenCC/'
        + OPENCC_COMMIT + '/data/dictionary/TSCharacters.txt'
    ),
    'HKVariants.txt': (
        'https://raw.githubusercontent.com/BYVoid/OpenCC/'
        + OPENCC_COMMIT + '/data/dictionary/HKVariants.txt'
    ),
    'TWVariants.txt': (
        'https://raw.githubusercontent.com/BYVoid/OpenCC/'
        + OPENCC_COMMIT + '/data/dictionary/TWVariants.txt'
    ),
}

# Readings that do not follow Standard Zhuang orthography and cannot be parsed by
# assets/zhuang-ipa.js (found during source QC).
BAD_READINGS = {'cein'}


def fetch(name):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        req = urllib.request.Request(SOURCES[name], headers={'User-Agent': 'zhuang-ipa-build'})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        with open(path, 'wb') as f:
            f.write(data)
        print('downloaded', name, len(data), 'bytes')
    return path


def load_draco():
    path = fetch('sawndip-table.txt')
    out = collections.defaultdict(list)
    for line in open(path, encoding='utf-8'):
        line = line.rstrip('\n')
        if not line or line.startswith('#'):
            continue
        parts = line.split('\t')
        if len(parts) < 2:
            continue
        ch, reading = parts[0], parts[1].strip()
        if len(ch) != 1:
            continue
        if ch and reading and reading not in BAD_READINGS and reading not in out[ch]:
            out[ch].append(reading)
    return out


def load_rime():
    path = fetch('sawndip.dict.yaml')
    out = collections.defaultdict(list)
    started = False
    for line in open(path, encoding='utf-8'):
        line = line.rstrip('\n')
        if line == '...':
            started = True
            continue
        if not started or not line or line.startswith('#'):
            continue
        parts = line.split('\t')
        if len(parts) < 2:
            continue
        raw, reading = parts[0], parts[1].strip()
        if not raw or not reading or reading in BAD_READINGS:
            continue
        # "[沈/渖]" means both glyphs share the reading.
        if raw.startswith('[') and raw.endswith(']') and '/' in raw:
            keys = [k for k in raw[1:-1].split('/') if len(k) == 1]
        else:
            keys = [raw] if len(raw) == 1 else []
        for ch in keys:
            if reading not in out[ch]:
                out[ch].append(reading)
    return out


def load_variant_edges():
    edges = collections.defaultdict(set)
    for name in ('STCharacters.txt', 'TSCharacters.txt', 'HKVariants.txt', 'TWVariants.txt'):
        path = fetch(name)
        for line in open(path, encoding='utf-8'):
            if not line.strip() or line.startswith('#'):
                continue
            parts = line.rstrip('\n').split('\t')
            if len(parts) < 2:
                continue
            key = parts[0]
            if len(key) != 1:
                continue
            for value in parts[1].split(' '):
                if not value or len(value) != 1 or value == key:
                    continue
                edges[key].add(value)
                edges[value].add(key)
    return edges


def filter_readings(readings):
    """Drop readings that cannot be parsed by the Standard Zhuang IPA core."""
    uniq = sorted({r for rs in readings.values() for r in rs})
    script = (
        "const Z=require('./assets/zhuang-ipa.js');"
        "let s='';process.stdin.on('data',d=>s+=d);"
        "process.stdin.on('end',()=>{const a=JSON.parse(s);"
        "console.log(JSON.stringify(a.filter(r=>!Z.parseSyllable(r))));});"
    )
    proc = subprocess.run(
        ['node', '-e', script], cwd=ROOT, input=json.dumps(uniq),
        capture_output=True, text=True, encoding='utf-8', check=True
    )
    bad = set(json.loads(proc.stdout))
    cleaned = {}
    for ch, rs in readings.items():
        keep = [r for r in rs if r not in bad]
        if keep:
            cleaned[ch] = keep
    print('dropped non-standard readings:', len(bad), 'entries;', len(readings) - len(cleaned), 'chars without readings')
    return cleaned


def resolve_variants(readings, edges, max_depth=3, max_targets=12):
    resolved = {}
    missing = [c for c in edges if c not in readings]
    for ch in missing:
        seen = {ch}
        queue = [(ch, 0)]
        targets = []
        while queue:
            cur, depth = queue.pop(0)
            if depth >= max_depth:
                continue
            for nxt in edges.get(cur, ()):
                if nxt in seen:
                    continue
                seen.add(nxt)
                if nxt in readings:
                    if nxt not in targets:
                        targets.append(nxt)
                else:
                    queue.append((nxt, depth + 1))
        if targets:
            resolved[ch] = targets[:max_targets]
    return resolved


def main():
    readings = collections.defaultdict(list)
    for source in (load_draco(), load_rime()):
        for ch, rs in source.items():
            for r in rs:
                if r not in readings[ch]:
                    readings[ch].append(r)

    readings = filter_readings(readings)
    variants = resolve_variants(readings, load_variant_edges())
    data = {'readings': {k: readings[k] for k in sorted(readings)},
            'variants': {k: variants[k] for k in sorted(variants)}}

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    header = (
        '/* 漢字・方塊壯字 → 壯語字音資料\n'
        ' * 由 tools/build_hanzi_data.py 產生，請勿手改。\n'
        ' * 來源：DracoLoong/sawndip-tables（GPL-3.0）；\n'
        ' *       laubonghaudoi/Chinese_Rime sawndip.dict.yaml（CC-BY-4.0）；\n'
        ' *       BYVoid/OpenCC（Apache-2.0）。\n'
        ' */\n'
    )
    js = (
        header +
        '(function (root, factory) {\n'
        '  if (typeof module === "object" && module.exports) { module.exports = factory(); }\n'
        '  else { root.ZHUANG_HAN_DATA = factory(); }\n'
        '})(typeof self !== "undefined" ? self : this, function () {\n'
        '  return ' + payload + ';\n'
        '});\n'
    )
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(js)

    entries = sum(len(v) for v in data['readings'].values())
    print('characters:', len(data['readings']))
    print('reading entries:', entries)
    print('variant fallbacks:', len(data['variants']))
    print('output:', OUT, len(js.encode('utf-8')), 'bytes')


if __name__ == '__main__':
    sys.exit(main())
