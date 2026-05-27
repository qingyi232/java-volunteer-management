import docx

doc = docx.Document(r"F:\26毕设单\基于Java的志愿服务活动管理系统的设计与实现\2201010536-陈雨婷-基于Java的志愿服务活动管理系统的设计与实现.docx")

output = []

# Full abstract text
for i in [19, 20, 21]:
    p = doc.paragraphs[i]
    output.append(f"[{i}] 字数={len(p.text.strip())} | {p.text.strip()}")

# Full acknowledgment text
for i in [311, 312, 313, 314, 315, 316]:
    p = doc.paragraphs[i]
    output.append(f"\n[{i}] 字数={len(p.text.strip())} | {p.text.strip()}")

# 3.1 full text
for i in [77, 78, 79]:
    p = doc.paragraphs[i]
    output.append(f"\n[{i}] 字数={len(p.text.strip())} | {p.text.strip()}")

with open("full_text.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(output))
print("Done")
