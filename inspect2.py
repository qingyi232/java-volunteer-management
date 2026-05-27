import docx

doc = docx.Document(r"F:\26毕设单\基于Java的志愿服务活动管理系统的设计与实现\2201010536-陈雨婷-基于Java的志愿服务活动管理系统的设计与实现.docx")

output = []

# 1. 找摘要内容
for i, p in enumerate(doc.paragraphs):
    text = p.text.strip()
    if "摘" in text and "要" in text and len(text) < 10:
        output.append(f"\n===== 摘要标题 (段落 {i}) =====")
        output.append(f"Style: {p.style.name}")
        for j in range(i+1, min(i+20, len(doc.paragraphs))):
            t = doc.paragraphs[j].text.strip()
            s = doc.paragraphs[j].style.name
            if t:
                output.append(f"[{j}] ({s}) 字数={len(t)} | {t}")
            if "关键词" in t or "关键字" in t or "ABSTRACT" in t or "Abstract" in t:
                break

# 2. 找致谢内容
for i, p in enumerate(doc.paragraphs):
    text = p.text.strip()
    if "致" in text and "谢" in text and len(text) < 10:
        output.append(f"\n===== 致谢 (段落 {i}) =====")
        output.append(f"Style: {p.style.name}")
        for j in range(i+1, min(i+20, len(doc.paragraphs))):
            t = doc.paragraphs[j].text.strip()
            if t:
                output.append(f"[{j}] 字数={len(t)} | {t}")

# 3. JWT段落详情
for i, p in enumerate(doc.paragraphs):
    text = p.text.strip()
    if "2.5" in text and ("JWT" in text or "jwt" in text.lower()):
        output.append(f"\n===== 2.5 JWT (段落 {i}) =====")
        for j in range(i, min(i+10, len(doc.paragraphs))):
            pp = doc.paragraphs[j]
            t = pp.text.strip()
            if t:
                output.append(f"[{j}] {t}")
                # 检查 runs 的字体间距
                for k, run in enumerate(pp.runs):
                    rt = run.text
                    spacing = run.font.cs_bold  # just check font properties
                    output.append(f"  run[{k}]: '{rt[:50]}' spacing={run.font.size}")
            if t and t.startswith("3"):
                break

# 4. 3.1 功能需求段落
for i, p in enumerate(doc.paragraphs):
    text = p.text.strip()
    if "3.1" in text and "功能需求" in text:
        output.append(f"\n===== 3.1 功能需求 (段落 {i}) =====")
        for j in range(i, min(i+10, len(doc.paragraphs))):
            t = doc.paragraphs[j].text.strip()
            s = doc.paragraphs[j].style.name
            if t:
                output.append(f"[{j}] ({s}) {t}")
            if t and t.startswith("3.2"):
                break

# 5. 标题样式详情
output.append(f"\n===== 章节标题样式详情 =====")
for i, p in enumerate(doc.paragraphs):
    style_name = p.style.name if p.style else "None"
    text = p.text.strip()
    if style_name and ("Heading" in style_name) and text:
        runs_info = []
        for r in p.runs:
            runs_info.append(f"bold={r.font.bold} size={r.font.size} color={r.font.color.rgb if r.font.color and r.font.color.rgb else 'None'}")
        output.append(f"[{i}] ({style_name}) {text[:60]} || runs: {'; '.join(runs_info[:3])}")

# 6. 表格内容预览 - 表4-1到4-6
output.append(f"\n===== 表格详情 =====")
for i, table in enumerate(doc.tables):
    rows = len(table.rows)
    cols = len(table.columns)
    output.append(f"\n--- 表格[{i}]: {rows}行x{cols}列 ---")
    for ri in range(min(3, rows)):
        row_data = []
        for ci in range(cols):
            cell_text = table.cell(ri, ci).text.strip()[:30]
            row_data.append(cell_text)
        output.append(f"  行{ri}: {' | '.join(row_data)}")

with open("inspect_result2.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(output))
print("Done, check inspect_result2.txt")
