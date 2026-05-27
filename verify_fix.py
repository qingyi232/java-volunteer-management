import docx

doc = docx.Document(r"F:\26毕设单\基于Java的志愿服务活动管理系统的设计与实现\2201010536-陈雨婷-基于Java的志愿服务活动管理系统的设计与实现.docx")

output = []

# 1. Verify abstract
output.append("===== 验证：摘要 =====")
for i, p in enumerate(doc.paragraphs):
    if "摘要" in p.text and len(p.text) > 50:
        output.append(f"[{i}] 字数={len(p.text.strip())} | {p.text.strip()[:200]}...")
        break

# 2. Verify headings
output.append("\n===== 验证：Heading 1 样式 =====")
for i, p in enumerate(doc.paragraphs):
    if p.style and p.style.name == "Heading 1" and p.text.strip():
        runs_info = []
        for r in p.runs:
            runs_info.append(f"bold={r.font.bold} size={r.font.size} color={r.font.color.rgb if r.font.color and r.font.color.rgb else 'None'}")
        output.append(f"[{i}] {p.text.strip()} || {'; '.join(runs_info[:2])}")

# 3. Verify 3.1 modules split
output.append("\n===== 验证：3.1 模块拆分 =====")
for i, p in enumerate(doc.paragraphs):
    if "（" in p.text and "模块" in p.text and ("用户认证" in p.text or "活动管理" in p.text or "报名管理" in p.text or "考勤签到" in p.text or "公告管理" in p.text or "用户管理" in p.text or "统计分析" in p.text):
        output.append(f"[{i}] ({p.style.name}) {p.text.strip()[:80]}...")

# 4. Verify acknowledgment
output.append("\n===== 验证：致谢 =====")
found_thanks = False
for i, p in enumerate(doc.paragraphs):
    if "时光飞逝" in p.text:
        found_thanks = True
    if found_thanks and p.text.strip():
        output.append(f"[{i}] 字数={len(p.text.strip())} | {p.text.strip()[:100]}")
    if "批评指正" in p.text:
        break

# 5. Verify tables
output.append("\n===== 验证：表格 =====")
from docx.oxml.ns import qn
for i in range(min(6, len(doc.tables))):
    table = doc.tables[i]
    tbl = table._tbl
    tblPr = tbl.find(qn('w:tblPr'))
    has_borders = False
    if tblPr is not None:
        borders = tblPr.find(qn('w:tblBorders'))
        has_borders = borders is not None
    first_cell_bold = False
    if len(table.rows) > 0 and table.rows[0].cells:
        for p in table.rows[0].cells[0].paragraphs:
            for r in p.runs:
                if r.font.bold:
                    first_cell_bold = True
    output.append(f"表格[{i}]: borders={has_borders} header_bold={first_cell_bold}")

with open("verify_result.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(output))
print("Done")
