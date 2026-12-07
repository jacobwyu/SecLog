"""生成默认社交分享图 public/og.png（1200x630），版式与站点一致。"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG = (43, 30, 20)
INK = (233, 219, 200)
MUTED = (195, 176, 150)
TITLE = (221, 168, 95)
RULE = (111, 90, 68)
DOT = (226, 196, 152, 20)

FONT_CN = "C:/Windows/Fonts/msyhbd.ttc"
FONT_CN_REG = "C:/Windows/Fonts/msyh.ttc"
FONT_SERIF = "C:/Windows/Fonts/timesbd.ttf"
FONT_SERIF_REG = "C:/Windows/Fonts/times.ttf"
FONT_MONO = "C:/Windows/Fonts/CascadiaMono.ttf"
FONT_SANS_ITALIC = "C:/Windows/Fonts/arialbi.ttf"

root = Path(__file__).resolve().parent.parent
out = root / "public" / "og.png"

img = Image.new("RGB", (W, H), BG)
draw = ImageDraw.Draw(img, "RGBA")

# 纸张斑点
for y in range(0, H, 36):
    for x in range(0, W, 36):
        if (x + y) % 72 == 0:
            draw.ellipse([x, y, x + 2, y + 2], fill=DOT)

# 页头
draw.text((W // 2, 58), "SecLog", font=ImageFont.truetype(FONT_SANS_ITALIC, 58), fill=TITLE, anchor="ma")
draw.text(
    (W // 2, 132),
    "jacob's security blog",
    font=ImageFont.truetype(FONT_SERIF_REG, 24),
    fill=INK,
    anchor="ma",
)
draw.line([(70, 182), (W - 70, 182)], fill=RULE, width=1)

# 左侧标题
draw.text((80, 232), "Web Security", font=ImageFont.truetype(FONT_SERIF, 58), fill=INK)
draw.text((80, 300), "Notes.", font=ImageFont.truetype(FONT_SERIF, 58), fill=INK)
draw.text(
    (84, 386),
    "漏洞原理 · 复现记录 · 代码审计 · 防御建设",
    font=ImageFont.truetype(FONT_CN_REG, 25),
    fill=MUTED,
)
draw.text(
    (84, 436),
    "jacobwyu.github.io/SecLog",
    font=ImageFont.truetype(FONT_MONO, 20),
    fill=MUTED,
)

# 右侧人像
portrait = Image.open(root / "public" / "portrait.jpg").resize((190, 190), Image.LANCZOS)
img.paste(portrait, (835, 240))
draw.rectangle([835, 240, 835 + 189, 240 + 189], outline=(160, 138, 109), width=1)

# 页脚
draw.line([(70, 532), (W - 70, 532)], fill=RULE, width=1)
draw.text(
    (80, 556),
    "No cookies. No trackers. Just notes.",
    font=ImageFont.truetype(FONT_MONO, 18),
    fill=MUTED,
)
draw.text(
    (W - 80, 556),
    "SINCE 2026",
    font=ImageFont.truetype(FONT_MONO, 18),
    fill=MUTED,
    anchor="ra",
)

img.save(out, "PNG")
print(f"wrote {out} {img.size}")
