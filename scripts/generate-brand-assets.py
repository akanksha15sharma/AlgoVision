"""Reproducible original brand artwork, not product screenshots. Requires Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT = Path(__file__).resolve().parents[1]
SCALE = 2

def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if bold else '') + '.ttf'
    return ImageFont.truetype(path, size * SCALE)

def logo(size):
    im = Image.new('RGB', (size * 4, size * 4), '#152131')
    d = ImageDraw.Draw(im)
    unit = size * 4 / 64
    for x, y, color in [(13,14,'#e7edf6'), (34,14,'#91e4cd'), (13,35,'#afa2e3'), (34,35,'#e7edf6')]:
        d.rounded_rectangle([x*unit,y*unit,(x+17)*unit,(y+17)*unit],radius=4*unit,fill=color)
    return im.resize((size,size),Image.Resampling.LANCZOS)

for name, size in [('favicon-32.png',32),('apple-touch-icon.png',180)]:
    logo(size).save(ROOT / 'public' / name, optimize=True)

w,h=1200*SCALE,630*SCALE
im=Image.new('RGB',(w,h))
pixels=im.load()
for y in range(h):
    for x in range(w):
        glow=max(0,1-((x/w-.8)**2+(y/h-.4)**2)**.5)
        pixels[x,y]=(int(14+glow*19),int(22+glow*20),int(35+glow*42))
d=ImageDraw.Draw(im)
xy=lambda values:tuple(v*SCALE for v in values)
for x in range(720,1200,40): d.line(xy((x,70,x,560)),fill='#26334b',width=1)
for y in range(80,560,40): d.line(xy((680,y,1150,y)),fill='#26334b',width=1)
im.paste(logo(48*SCALE),(64*SCALE,49*SCALE))
d.text(xy((128,53)),'algovision.',font=font(28,True),fill='#eff4ff')
d.text(xy((64,159)),'See algorithms',font=font(62,True),fill='#f1f5fb')
d.text(xy((64,239)),'differently.',font=font(62,True),fill='#a9e9d7')
d.text(xy((67,345)),'Interactive data structures & algorithms',font=font(20),fill='#b6c3d6')
d.text(xy((67,379)),'Trace every step. Build real understanding.',font=font(19),fill='#b6c3d6')
# Isometric platform and bars: original vector-style product illustration.
d.polygon([xy(p) for p in [(728,452),(1038,492),(1132,436),(823,397)]],fill='#354364')
d.polygon([xy(p) for p in [(728,452),(1038,492),(1038,510),(728,471)]],fill='#23314b')
d.polygon([xy(p) for p in [(1038,492),(1132,436),(1132,455),(1038,510)]],fill='#19273e')
for i,height in enumerate([96,173,132,242,194,287]):
    x,y=776+i*49,444+i*6
    front='#a59aeb' if i%3 else '#8edcc7'
    d.polygon([xy(p) for p in [(x,y-height),(x+30,y-height+4),(x+30,y+4),(x,y)]],fill=front)
    d.polygon([xy(p) for p in [(x+30,y-height+4),(x+47,y-height-7),(x+47,y-7),(x+30,y+4)]],fill='#69649e' if i%3 else '#478d83')
    d.polygon([xy(p) for p in [(x,y-height),(x+17,y-height-11),(x+47,y-height-7),(x+30,y-height+4)]],fill='#c9bff9' if i%3 else '#c2f4e4')
for x,text,width in [(66,'2D / 3D',126),(208,'COMPARE',145),(369,'PRACTICE',145)]:
    d.rounded_rectangle(xy((x,487,x+width,529)),radius=13*SCALE,outline='#62728e',width=1*SCALE)
    d.text(xy((x+18,498)),text,font=font(14,True),fill='#dce6f4')
d.text(xy((67,572)),'LEARN  /  VISUALIZE  /  PRACTICE',font=font(13),fill='#a7b8d0')
im.resize((1200,630),Image.Resampling.LANCZOS).save(ROOT/'public/social-preview.png',optimize=True)
