"""生成默认社交分享图 public/og.png（1200x630）。改站点名后可重新运行。"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 630
BG = (10, 14, 16)
INK = (231, 238, 240)
MUTED = (132, 150, 156)
ACCENT = (55, 217, 159)
GRID = (255, 255, 255, 14)

FONT_CN = "C:/Windows/Fonts/msyhbd.ttc"
FONT_CN_REG = "C:/Windows/Fonts/msyh.ttc"
FONT_MONO = "C:/Windows/Fonts/CascadiaMono.ttf"

root = Path(__file__).resolve().parent.parent
out = root / "public" / "og.png"

img = Image.new("RGB", (W, H), BG)
draw = ImageDraw.Draw(img, "RGBA")

# 细网格
for x in range(0, W, 48):
    draw.line([(x, 0), (x, H)], fill=GRID, width=1)
for y in range(0, H, 48):
    draw.line([(0, y), (W, y)], fill=GRID, width=1)

# 右上角光晕
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gdraw = ImageDraw.Draw(glow)
gdraw.ellipse([W - 420, -260, W + 260, 320], fill=(55, 217, 159, 46))
glow = glow.filter(ImageFilter.GaussianBlur(120))
img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
draw = ImageDraw.Draw(img, "RGBA")

# 顶部强调线
draw.rectangle([0, 0, W, 6], fill=ACCENT)

# 终端图标
draw.rounded_rectangle([90, 86, 148, 144], radius=12, fill=ACCENT)
font_mark = ImageFont.truetype(FONT_MONO, 34)
draw.text((99, 96), ">_", font=font_mark, fill=BG)

font_brand = ImageFont.truetype(FONT_MONO, 30)
draw.text((168, 100), "SecLog", font=font_brand, fill=INK)
draw.text((168, 138), "SECURITY NOTES", font=ImageFont.truetype(FONT_MONO, 16), fill=MUTED)

# 标题
font_title = ImageFont.truetype(FONT_CN, 74)
draw.text((90, 236), "记录 Web 安全的", font=font_title, fill=INK)
draw.text((90, 336), "攻防逻辑", font=font_title, fill=ACCENT)
draw.rectangle([94, 430, 94 + 86, 434], fill=ACCENT)

font_sub = ImageFont.truetype(FONT_CN_REG, 26)
draw.text((90, 470), "漏洞原理 · 复现记录 · 代码审计 · 防御建设", font=font_sub, fill=MUTED)

# 底部信息
draw.line([(90, 548), (W - 90, 548)], fill=(255, 255, 255, 26), width=1)
font_small = ImageFont.truetype(FONT_MONO, 20)
draw.text((90, 570), "seclog.example.com", font=font_small, fill=MUTED)
draw.text((W - 90 - 150, 570), "SINCE 2026", font=font_small, fill=MUTED)

img.save(out, "PNG")
print(f"wrote {out} {img.size}")
