import docx

doc = docx.Document(r"F:\26毕设单\基于Java的志愿服务活动管理系统的设计与实现\2201010536-陈雨婷-基于Java的志愿服务活动管理系统的设计与实现.docx")

output = []

# Scan first 55 paragraphs for abstract area
output.append("===== 前55段全扫描 =====")
for i in range(min(55, len(doc.paragraphs))):
    p = doc.paragraphs[i]
    text = p.text.strip()
    style = p.style.name
    if text:
        output.append(f"[{i}] ({style}) 字数={len(text)} | {text[:150]}")

# Check heading 1 styles in detail
output.append("\n===== Heading 1 样式对比 =====")
for i, p in enumerate(doc.paragraphs):
    if p.style and p.style.name == "Heading 1" and p.text.strip():
        text = p.text.strip()
        fmt_details = []
        for r in p.runs:
            f = r.font
            fmt_details.append(
                f"text='{r.text[:20]}' bold={f.bold} size={f.size} "
                f"color_rgb={f.color.rgb if f.color and f.color.rgb else 'None'} "
                f"color_theme={f.color.theme_color if f.color else 'None'}"
            )
        output.append(f"[{i}] {text}")
        for fd in fmt_details:
            output.append(f"    {fd}")

# Check paragraph 72 runs in detail for JWT spacing issue
output.append("\n===== 段落72 runs详情 (JWT Token部分) =====")
p72 = doc.paragraphs[72]
for k, run in enumerate(p72.runs):
    f = run.font
    from docx.oxml.ns import qn
    rPr = run._element.find(qn('w:rPr'))
    spacing_elem = rPr.find(qn('w:spacing')) if rPr is not None else None
    spacing_val = spacing_elem.get(qn('w:val')) if spacing_elem is not None else None
    output.append(
        f"run[{k}]: text='{run.text[:60]}' "
        f"size={f.size} bold={f.bold} italic={f.italic} "
        f"spacing_val={spacing_val}"
    )

# Check table border/format details for tables 0-4 (which are tables 4-1 to 4-5)
output.append("\n===== 表格边框/样式检查 =====")
for i in range(min(6, len(doc.tables))):
    table = doc.tables[i]
    tbl = table._tbl
    tblPr = tbl.find('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}tblPr')
    style = table.style.name if table.style else "None"
    alignment = table.alignment
    output.append(f"\n--- 表格[{i}] style={style} alignment={alignment} ---")
    # Check first row cell formatting
    if len(table.rows) > 0:
        for ci, cell in enumerate(table.rows[0].cells):
            cell_text = cell.text.strip()[:20]
            for p in cell.paragraphs:
                pf = p.paragraph_format
                output.append(f"  header_cell[{ci}] '{cell_text}' alignment={pf.alignment}")

with open("inspect_result3.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(output))
print("Done, check inspect_result3.txt")
