import docx
import sys

doc = docx.Document(r"F:\26毕设单\基于Java的志愿服务活动管理系统的设计与实现\2201010536-陈雨婷-基于Java的志愿服务活动管理系统的设计与实现.docx")

print("=" * 60)
print("段落总数:", len(doc.paragraphs))
print("表格总数:", len(doc.tables))
print("=" * 60)

for i, p in enumerate(doc.paragraphs):
    style_name = p.style.name if p.style else "None"
    text = p.text.strip()
    if not text:
        continue
    if "摘" in text and "要" in text and len(text) < 10:
        print(f"\n{'='*40} 摘要标题 (段落 {i}) {'='*40}")
        print(f"  Style: {style_name}")
        for j in range(i+1, min(i+30, len(doc.paragraphs))):
            t = doc.paragraphs[j].text.strip()
            s = doc.paragraphs[j].style.name if doc.paragraphs[j].style else "None"
            if t:
                print(f"  [{j}] ({s}) {t[:200]}")
            if "关键词" in t or "关键字" in t or "abstract" in t.lower() or "keyword" in t.lower():
                break

    if "目" in text and "录" in text and len(text) < 10:
        print(f"\n{'='*40} 目录 (段落 {i}) {'='*40}")
        print(f"  Style: {style_name}")
        for j in range(i+1, min(i+5, len(doc.paragraphs))):
            t = doc.paragraphs[j].text.strip()
            s = doc.paragraphs[j].style.name if doc.paragraphs[j].style else "None"
            print(f"  [{j}] ({s}) {t[:100]}")

    if "2.5" in text and ("JWT" in text or "jwt" in text.lower()):
        print(f"\n{'='*40} 2.5 JWT (段落 {i}) {'='*40}")
        print(f"  Style: {style_name}")
        print(f"  Text: {text[:300]}")
        for j in range(i+1, min(i+15, len(doc.paragraphs))):
            t = doc.paragraphs[j].text.strip()
            if t:
                print(f"  [{j}] {t[:200]}")
            if t and t.startswith("2.6"):
                break

    if "3.1" in text and "功能需求" in text:
        print(f"\n{'='*40} 3.1 功能需求 (段落 {i}) {'='*40}")
        print(f"  Style: {style_name}")
        for j in range(i+1, min(i+50, len(doc.paragraphs))):
            t = doc.paragraphs[j].text.strip()
            s = doc.paragraphs[j].style.name if doc.paragraphs[j].style else "None"
            if t:
                print(f"  [{j}] ({s}) {t[:200]}")
            if t and (t.startswith("3.2") or t.startswith("3.3")):
                break

    if "致" in text and "谢" in text and len(text) < 10:
        print(f"\n{'='*40} 致谢 (段落 {i}) {'='*40}")
        print(f"  Style: {style_name}")
        for j in range(i+1, min(i+30, len(doc.paragraphs))):
            t = doc.paragraphs[j].text.strip()
            if t:
                print(f"  [{j}] {t[:200]}")

print(f"\n{'='*40} 章节标题扫描 {'='*40}")
for i, p in enumerate(doc.paragraphs):
    style_name = p.style.name if p.style else "None"
    text = p.text.strip()
    if style_name and ("Heading" in style_name or "标题" in style_name or "heading" in style_name):
        font = p.runs[0].font if p.runs else None
        bold = font.bold if font else None
        size = font.size if font else None
        color_rgb = font.color.rgb if font and font.color and font.color.rgb else None
        print(f"  [{i}] ({style_name}) bold={bold} size={size} color={color_rgb} | {text[:80]}")

print(f"\n{'='*40} 表格扫描 {'='*40}")
for i, table in enumerate(doc.tables):
    rows = len(table.rows)
    cols = len(table.columns)
    first_cell = table.cell(0, 0).text.strip()[:50] if rows > 0 and cols > 0 else ""
    print(f"  表格[{i}]: {rows}行x{cols}列 | 首单元格: {first_cell}")
