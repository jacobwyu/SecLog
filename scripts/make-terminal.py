"""生成页头的小终端图（代替老式个人站的头像位）。"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 320, 200
BG = (8, 10, 8)
GREEN = (127, 255, 127)
DIM = (90, 190, 90)
BORDER = (90, 90, 90)

root = Path(__file__).resolve().parent.parent
out = root / "public" / "terminal.png"

img = Image.new("RGB", (W, H), BG)
draw = ImageDraw.Draw(img, "RGBA")

font = ImageFont.truetype("C:/Windows/Fonts/CascadiaMono.ttf", 16)
small = ImageFont.truetype("C:/Windows/Fonts/CascadiaMono.ttf", 14)

lines = [
    ("seclog:~$ whoami", GREEN),
    ("web security", DIM),
    ("seclog:~$ ls notes/", GREEN),
    ("sqli  xss  idor", DIM),
    ("seclog:~$ ", GREEN),
]

y = 22
for text, color in lines:
    draw.text((18, y), text, font=font, fill=color)
    y += 28

# 光标
draw.rectangle([18 + int(font.getlength("seclog:~$ ")) + 1, y - 28 + 2, 18 + int(font.getlength("seclog:~$ ")) + 9, y - 28 + 16], fill=GREEN)

# 扫描线
for sy in range(0, H, 4):
    draw.line([(0, sy), (W, sy)], fill=(0, 0, 0, 40))

draw.rectangle([0, 0, W - 1, H - 1], outline=BORDER, width=2)

img.save(out, "PNG")
print(f"wrote {out} {img.size}")
