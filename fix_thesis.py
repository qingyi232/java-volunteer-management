import docx
from docx.shared import Pt, RGBColor, Cm, Emu
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml
from docx.enum.text import WD_ALIGN_PARAGRAPH
import shutil
import copy

SRC = r"F:\26毕设单\基于Java的志愿服务活动管理系统的设计与实现\2201010536-陈雨婷-基于Java的志愿服务活动管理系统的设计与实现.docx"
DST = SRC  # overwrite

shutil.copy2(SRC, SRC.replace(".docx", "-backup.docx"))
print("备份已创建")

doc = docx.Document(SRC)

# ========== 1. 精简摘要至约400字 ==========
print("\n[1] 精简摘要...")
new_abstract = (
    "摘要：随着我国志愿服务事业的蓬勃发展，志愿者人数和服务组织数量持续增长。"
    "然而，许多中小型志愿服务组织仍采用传统线下方式管理活动信息、志愿者报名和服务时长记录等工作，"
    "存在信息传递不及时、数据统计不准确、管理效率低下等问题。"
    "针对此，本文设计并实现了一套基于Java的志愿服务活动管理系统，旨在通过信息化手段提升志愿服务管理水平。"
    "系统采用前后端分离的B/S架构，后端基于Spring Boot框架，结合MyBatis-Plus实现数据持久化操作，"
    "使用JWT技术完成用户身份认证与权限管理，数据库采用MySQL存储系统数据；"
    "前端使用React框架配合TypeScript语言进行开发。"
    "系统实现了用户认证、活动管理、报名管理、签到考勤、公告管理、用户管理及数据统计分析等七大功能模块。"
    "经过系统性的功能测试和实际验证，系统各项功能运行稳定、操作流畅，"
    "能够有效提高志愿服务活动的组织管理效率，实现志愿者信息和服务数据的在线化管理，具有一定的实际应用价值。"
)
print(f"  新摘要字数: {len(new_abstract)}")

# paragraphs 19, 20, 21 are abstract content
# Replace 19 with new text, clear 20 and 21
p19 = doc.paragraphs[19]
p20 = doc.paragraphs[20]
p21 = doc.paragraphs[21]

# Preserve original formatting from p19's first run
orig_font_size = None
orig_font_name = None
orig_font_name_eastAsia = None
if p19.runs:
    r0 = p19.runs[0]
    orig_font_size = r0.font.size
    rPr = r0._element.find(qn('w:rPr'))
    if rPr is not None:
        rFonts = rPr.find(qn('w:rFonts'))
        if rFonts is not None:
            orig_font_name = rFonts.get(qn('w:ascii'))
            orig_font_name_eastAsia = rFonts.get(qn('w:eastAsia'))

# Clear all runs in p19
for run in p19.runs:
    run._element.getparent().remove(run._element)

# Add new run with preserved formatting
new_run = p19.add_run(new_abstract)
new_run.font.size = orig_font_size
if orig_font_name or orig_font_name_eastAsia:
    rPr = new_run._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = parse_xml(f'<w:rFonts {nsdecls("w")}/>')
        rPr.insert(0, rFonts)
    if orig_font_name:
        rFonts.set(qn('w:ascii'), orig_font_name)
        rFonts.set(qn('w:hAnsi'), orig_font_name)
    if orig_font_name_eastAsia:
        rFonts.set(qn('w:eastAsia'), orig_font_name_eastAsia)

# Clear p20 and p21 content (keep paragraphs to preserve structure)
for run in p20.runs:
    run._element.getparent().remove(run._element)
for run in p21.runs:
    run._element.getparent().remove(run._element)

# Delete empty p20 and p21 from document
p20._element.getparent().remove(p20._element)
p21._element.getparent().remove(p21._element)

print("  摘要已精简")

# ========== Re-read doc to get updated paragraph indices ==========
# After removing 2 paragraphs, indices shift by -2 after paragraph 19
# But since we're working with the same doc object, we need to be careful
# Let's re-index by finding paragraphs by content

def find_para_by_text(doc, text_fragment, start=0):
    for i, p in enumerate(doc.paragraphs):
        if i >= start and text_fragment in p.text:
            return i, p
    return None, None

# ========== 4. 统一大标题样式（Heading 1）==========
print("\n[4] 统一章节大标题样式...")
for p in doc.paragraphs:
    if p.style and p.style.name == "Heading 1" and p.text.strip():
        for run in p.runs:
            run.font.bold = True
            run.font.color.rgb = RGBColor(0, 0, 0)
            # Unify size: 参考文献 and 致谢 had 190500, others 203200
            # Set all to 203200 (16pt = 203200 EMU)
            run.font.size = Pt(16)
        print(f"  已统一: {p.text.strip()}")

# Also fix Heading 2 consistency
for p in doc.paragraphs:
    if p.style and p.style.name == "Heading 2" and p.text.strip():
        for run in p.runs:
            run.font.bold = True
            run.font.color.rgb = RGBColor(0, 0, 0)
            run.font.size = Pt(14)

print("  标题样式统一完成")

# ========== 3. JWT section "字段中携带该Token" 字间距修复 ==========
print("\n[3] 修复JWT段落字间距...")
idx_jwt, p_jwt = find_para_by_text(doc, "字段中携带该Token")
if p_jwt:
    # The issue is inconsistent font between Chinese and English runs
    # Unify all runs to same font properties
    for run in p_jwt.runs:
        rPr = run._element.get_or_add_rPr()
        # Remove any explicit spacing that might cause issues
        spacing = rPr.find(qn('w:spacing'))
        if spacing is not None:
            rPr.remove(spacing)
        # Ensure consistent font
        run.font.size = Pt(12)
    print(f"  已修复段落 [{idx_jwt}] 的字间距")
else:
    print("  未找到JWT段落")

# ========== 5. 3.1 功能需求 序号拆分为逐条列出 ==========
print("\n[5] 拆分3.1功能需求序号...")

# Find the two paragraphs with modules (1)-(7)
idx_mod1, p_mod1 = find_para_by_text(doc, "（1）用户认证模块")
idx_mod2, p_mod2 = find_para_by_text(doc, "（5）公告管理模块")

if p_mod1 and p_mod2:
    modules = [
        "（1）用户认证模块：包括用户的注册和登录功能。新用户可以通过注册页面创建账号，已注册用户通过用户名和密码进行登录，登录成功后系统根据用户角色显示不同的功能界面。",
        "（2）活动管理模块：管理员可以对志愿活动进行创建、编辑、删除等操作，设置活动的标题、描述、地点、时间、招募人数等信息。所有用户都可以浏览活动列表，支持按关键词搜索和按状态筛选。",
        "（3）报名管理模块：志愿者可以在线报名参加活动，系统会进行名额检查并自动完成报名审批，同时更新活动的已报名人数。",
        "（4）考勤签到模块：管理员可以为已报名的志愿者记录签到情况，包括签到状态（已签到/缺席/请假）和实际服务时长，签到完成后系统自动累加志愿者的总服务时长。",
        "（5）公告管理模块：管理员可以发布、编辑和删除系统公告，支持公告置顶功能，公告信息会在系统首页进行滚动展示。",
        "（6）用户管理模块：管理员可以查看所有注册用户的列表信息，支持按关键词搜索和按角色筛选，可以启用或禁用用户账号。",
        "（7）统计分析模块：系统提供志愿者服务时长排行榜、个人服务统计、活动参与数据图表等统计信息，管理员还可以导出统计报表。",
    ]

    # Get formatting from p_mod1
    mod_style = p_mod1.style
    mod_fmt = None
    if p_mod1.runs:
        mod_fmt = p_mod1.runs[0]

    # Clear original two paragraphs
    for run in p_mod1.runs:
        run._element.getparent().remove(run._element)

    # Set first module in p_mod1
    first_run = p_mod1.add_run(modules[0])
    if mod_fmt:
        first_run.font.size = mod_fmt.font.size
    first_run.font.size = Pt(12)

    # Insert remaining modules after p_mod1
    parent = p_mod1._element.getparent()
    insert_after = p_mod1._element

    for mod_text in modules[1:4]:
        new_p = parse_xml(
            f'<w:p {nsdecls("w")}>'
            f'<w:pPr><w:ind w:firstLineChars="200" w:firstLine="480"/></w:pPr>'
            f'</w:p>'
        )
        new_p_obj = docx.oxml.CT_P.__new__(docx.oxml.CT_P)
        new_p_obj._element = new_p
        
        new_para = docx.text.paragraph.Paragraph(new_p, p_mod1._element.getparent())
        new_run_elem = parse_xml(
            f'<w:r {nsdecls("w")}>'
            f'<w:rPr><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>'
            f'<w:t xml:space="preserve">{mod_text}</w:t>'
            f'</w:r>'
        )
        new_p.append(new_run_elem)
        insert_after.addnext(new_p)
        insert_after = new_p

    # Now handle p_mod2 - replace with module 5, then add 6 and 7
    for run in p_mod2.runs:
        run._element.getparent().remove(run._element)
    
    mod5_run = p_mod2.add_run(modules[4])
    mod5_run.font.size = Pt(12)

    insert_after2 = p_mod2._element
    for mod_text in modules[5:]:
        new_p = parse_xml(
            f'<w:p {nsdecls("w")}>'
            f'<w:pPr><w:ind w:firstLineChars="200" w:firstLine="480"/></w:pPr>'
            f'</w:p>'
        )
        new_run_elem = parse_xml(
            f'<w:r {nsdecls("w")}>'
            f'<w:rPr><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>'
            f'<w:t xml:space="preserve">{mod_text}</w:t>'
            f'</w:r>'
        )
        new_p.append(new_run_elem)
        insert_after2.addnext(new_p)
        insert_after2 = new_p

    print("  功能模块已拆分为逐条显示")
else:
    print(f"  未找到模块段落: mod1={idx_mod1}, mod2={idx_mod2}")

# ========== 6. 表格4-1到4-6格式修复 ==========
print("\n[6] 修复表格格式...")

def set_table_borders(table):
    """Set table borders to single black 4pt (half-point) lines"""
    tbl = table._tbl
    tblPr = tbl.find(qn('w:tblPr'))
    if tblPr is None:
        tblPr = parse_xml(f'<w:tblPr {nsdecls("w")}/>')
        tbl.insert(0, tblPr)
    
    # Remove existing borders
    existing_borders = tblPr.find(qn('w:tblBorders'))
    if existing_borders is not None:
        tblPr.remove(existing_borders)

    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '  <w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '  <w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '  <w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '  <w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '  <w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '  <w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '</w:tblBorders>'
    )
    tblPr.append(borders)

    # Set table style to Table Grid for consistent appearance
    tblStyle = tblPr.find(qn('w:tblStyle'))
    if tblStyle is not None:
        tblPr.remove(tblStyle)
    tblStyle = parse_xml(f'<w:tblStyle {nsdecls("w")} w:val="TableGrid"/>')
    tblPr.insert(0, tblStyle)

def format_header_row(table):
    """Bold the header row and center-align all cells"""
    if len(table.rows) > 0:
        for cell in table.rows[0].cells:
            for p in cell.paragraphs:
                for run in p.runs:
                    run.font.bold = True
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    # Center all cells in table
    for row in table.rows:
        for cell in row.cells:
            for p in cell.paragraphs:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER

# Fix tables 0-5 (corresponding to 表4-1 through 表4-6)
for i in range(min(6, len(doc.tables))):
    table = doc.tables[i]
    set_table_borders(table)
    format_header_row(table)
    print(f"  表格[{i}] 已修复边框和对齐")

print("  表格格式修复完成")

# ========== 7. 致谢精简 ==========
print("\n[7] 精简致谢内容...")

# Find acknowledgment paragraphs
idx_thanks_start = None
for i, p in enumerate(doc.paragraphs):
    if "时光飞逝" in p.text and "大学生活" in p.text:
        idx_thanks_start = i
        break

if idx_thanks_start is not None:
    # Find all acknowledgment paragraphs
    thanks_paras = []
    for i in range(idx_thanks_start, min(idx_thanks_start + 10, len(doc.paragraphs))):
        p = doc.paragraphs[i]
        if p.text.strip():
            thanks_paras.append((i, p))
        if "批评指正" in p.text:
            break

    # New acknowledgment content - condensed version
    new_thanks = [
        "时光飞逝，四年的大学生活即将画上句号。在这篇毕业论文完成之际，我想借此机会向在我学习和生活中给予过帮助和关怀的所有人表示最诚挚的感谢。",
        "首先，我要衷心感谢我的指导老师。在本次毕业设计的整个过程中，从课题的选定、方案的确定到系统的开发和论文的撰写，指导老师都给予了我悉心的指导和耐心的帮助，帮助我克服了一个又一个难关。老师严谨认真的治学态度和专业深厚的学术水平，深深地影响了我，让我受益匪浅。",
        "同时，我要感谢安徽三联学院工学部的全体老师们和一起学习成长的同学们。老师们传授的扎实专业知识和实践技能，为我完成本次毕业设计奠定了坚实的基础；同学们之间的交流和讨论让我获得了许多有价值的思路和灵感。",
        "最后，我要特别感谢我的家人。感谢他们一直以来对我学业的支持和生活上的关怀照顾，给了我坚持学习和不断前进的动力。",
        "由于本人水平有限，论文中难免存在一些不足之处，恳请各位老师和专家批评指正。",
    ]

    # Replace content of existing paragraphs
    for idx, (para_idx, para) in enumerate(thanks_paras):
        # Clear existing runs
        for run in para.runs:
            run._element.getparent().remove(run._element)
        
        if idx < len(new_thanks):
            new_run = para.add_run(new_thanks[idx])
            new_run.font.size = Pt(12)
        # If there are more original paragraphs than new ones, clear them

    # If original had more paragraphs (6 paras -> 5 paras), remove extra
    if len(thanks_paras) > len(new_thanks):
        for extra_idx in range(len(new_thanks), len(thanks_paras)):
            para_idx, para = thanks_paras[extra_idx]
            para._element.getparent().remove(para._element)

    print(f"  致谢已精简（{len(thanks_paras)}段 -> {len(new_thanks)}段）")
else:
    print("  未找到致谢段落")

# ========== 2. 目录页码罗马数字 ==========
print("\n[2] 目录页码设置为罗马数字...")
# This requires modifying section properties for the front matter
# The TOC is typically in a section before the main content
# We need to find/create a section break and set page numbering format to Roman

# Find the paragraph after TOC (before chapter 1)
idx_toc, p_toc = find_para_by_text(doc, "目  录")
idx_ch1, p_ch1 = find_para_by_text(doc, "1 绪论")

if p_toc and p_ch1:
    # Set Roman numeral page numbering for the section containing TOC
    # Find sectPr in the last paragraph before chapter 1, or add one
    # The section break should be before chapter 1
    
    # Check if there's a section break before chapter 1
    prev_p = None
    for i, p in enumerate(doc.paragraphs):
        if p._element == p_ch1._element:
            break
        prev_p = p
    
    if prev_p is not None:
        # Add section break before chapter 1 if not exists
        pPr = prev_p._element.find(qn('w:pPr'))
        if pPr is None:
            pPr = parse_xml(f'<w:pPr {nsdecls("w")}/>')
            prev_p._element.insert(0, pPr)
        
        sectPr = pPr.find(qn('w:sectPr'))
        if sectPr is None:
            sectPr = parse_xml(f'<w:sectPr {nsdecls("w")}/>')
            pPr.append(sectPr)

        # Set page number format to lowercase Roman (i, ii, iii)
        pgNumType = sectPr.find(qn('w:pgNumType'))
        if pgNumType is None:
            pgNumType = parse_xml(f'<w:pgNumType {nsdecls("w")}/>')
            sectPr.append(pgNumType)
        pgNumType.set(qn('w:fmt'), 'lowerRoman')
        pgNumType.set(qn('w:start'), '1')

        print("  已设置目录区域页码为罗马数字格式")
    else:
        print("  未找到合适的分节位置")
else:
    print(f"  未找到目录或绪论: toc={idx_toc}, ch1={idx_ch1}")

# ========== Save ==========
doc.save(DST)
print(f"\n文件已保存: {DST}")
print("所有修改完成！")
