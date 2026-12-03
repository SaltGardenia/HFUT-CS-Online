# 提取「操作系统」2025 新版课件（补充资料/大三上/操作系统/*.pdf）逐页文本。
# 产物写入 _audit/os_2025_extract/（不入库），供人工核对与网页内容整理。
# 用法：python _tools/extract_os_2025.py
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / '补充资料' / '大三上' / '操作系统'
OUT = ROOT / '_audit' / 'os_2025_extract'
OUT.mkdir(parents=True, exist_ok=True)

import pymupdf

for pdf in sorted(SRC.glob('*.pdf')):
    tag = pdf.stem.replace(' ', '').split('章')[0]  # 第01章 → 第01
    doc = pymupdf.open(pdf)
    parts = [f'===== {pdf.name} | {doc.page_count} 页 =====']
    empty = 0
    for i, page in enumerate(doc, 1):
        text = page.get_text('text').strip()
        if not text:
            empty += 1
        parts.append(f'--- p{i} ---\n{text}')
    doc.close()
    (OUT / f'{tag}.txt').write_text('\n\n'.join(parts), encoding='utf-8')
    print(f'{tag}: {pdf.name} -> {len(parts)-1} 页（空文本页 {empty}）')
