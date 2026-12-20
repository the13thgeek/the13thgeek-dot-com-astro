#!/usr/bin/env python3
"""theMainframe key art: tilted bento of theMainframe widgets + nameplates.

  python3 scripts/mainframe-bento.py [seed=7] [bg=#082766] [out.png]

Middle block = widget crops + 5 fake-name plates from sources/the-mainframe/.
The rest of the grid is filled (seeded random) with nameplate art from
public/assets/twitch/nameplates/ (collab plate sk33tle excluded), some turned
90 degrees. ANG env var = tilt (default -6). Output 1600x900 (the `project` size);
convert to WebP and copy to public/assets/projects/themainframe.webp.
Redo after theMainframe 2.0.
"""
import random, sys, glob, os
from PIL import Image, ImageDraw, ImageFilter
seed=int(sys.argv[1]) if len(sys.argv)>1 else 7; bg=sys.argv[2] if len(sys.argv)>2 else '#082766'; out=sys.argv[3] if len(sys.argv)>3 else os.path.join(os.path.dirname(__file__),'../out/the-mainframe/bento.png')
random.seed(seed)
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))
S=R+'/tools/case-study-images/sources/the-mainframe/'
U=80; G=22; P=U+G  # cell, gap, pitch
COLS,ROWS=26,17
W,H=COLS*P+G, ROWS*P+G
can=Image.new('RGBA',(W,H),(0,0,0,0))
occ=[[False]*COLS for _ in range(ROWS)]
def box(c,r,w,h): return (G+c*P, G+r*P, w*P-G, h*P-G)
def cover(im,w,h,ay=0.0,ax=0.5):
    s=max(w/im.width,h/im.height); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    x=round((im.width-w)*ax); y=round((im.height-h)*ay); return im.crop((x,y,x+w,y+h))
def put(im,c,r,w,h,**k):
    x,y,bw,bh=box(c,r,w,h); t=cover(im.convert('RGBA'),bw,bh,**k)
    m=Image.new('L',(bw,bh),0); ImageDraw.Draw(m).rounded_rectangle([0,0,bw-1,bh-1],14,fill=255)
    can.paste(t,(x,y),m)
    for rr in range(r,r+h):
        for cc in range(c,c+w):
            if 0<=rr<ROWS and 0<=cc<COLS: occ[rr][cc]=True
# middle block
c0,r0=6,5
put(Image.open(S+'w-requests.png'),c0,r0,4,6,ay=0)
put(Image.open(S+'w-stream.png'),c0+4,r0,4,3,ay=0)
put(Image.open(S+'w-profile.png'),c0+4,r0+3,4,3)
put(Image.open(S+'w-usercard.png'),c0+8,r0,3,4,ay=0)
named=['np-stratos','np-ddr1','np-topfan24','np-sakurap','np-2025vinyl']
put(Image.open(S+named[0]+'.png'),c0+8,r0+4,3,1,ay=.9)
put(Image.open(S+named[1]+'.png'),c0+8,r0+5,3,1,ay=.9)
put(Image.open(S+named[2]+'.png'),c0+11,r0+1,3,1,ay=.9)
put(Image.open(S+named[3]+'.png'),c0+11,r0+2,3,1,ay=.9)
put(Image.open(S+named[4]+'.png'),c0+11,r0+3,3,1,ay=.9)
BW,BH=14,6
plates=[p for p in glob.glob(R+'/public/assets/twitch/nameplates/*.webp') if 'sk33tle' not in p]
random.shuffle(plates); pi=[0]
def nxt():
    p=plates[pi[0]%len(plates)]; pi[0]+=1; return Image.open(p).convert('RGBA')
def free(c,r,w,h):
    return all(0<=rr<ROWS and 0<=cc<COLS and not occ[rr][cc] for rr in range(r,r+h) for cc in range(c,c+w))
for r in range(ROWS):
    for c in range(COLS):
        if occ[r][c]: continue
        opts=[]
        if free(c,r,4,1): opts+= [('h',4)]*3
        if free(c,r,1,4): opts+= [('v',4)]
        if free(c,r,3,1): opts+= [('h',3)]
        if not opts:
            for n in (3,2,1):
                if free(c,r,1,n) and n>1: opts=[('v',n)]; break
                if free(c,r,n,1): opts=[('h',n)]; break
        k,n=random.choice(opts)
        im=nxt()
        if k=='h': put(im,c,r,n,1,ay=.5)
        else: put(im.rotate(90,expand=True),c,r,1,n,ay=.5)
ang=float(os.environ.get('ANG','-6'))
rot=can.rotate(ang,resample=Image.BICUBIC,expand=True)
# centre middle block
cx=G+(c0+BW/2)*P-G/2; cy=G+(r0+BH/2)*P-G/2
import math
a=math.radians(-ang); ox,oy=W/2,H/2; dx,dy=cx-ox,cy-oy
rx=rot.width/2+dx*math.cos(a)-dy*math.sin(a); ry=rot.height/2+dx*math.sin(a)+dy*math.cos(a)
OW,OH=1600,900
crop=rot.crop((round(rx-OW/2),round(ry-OH/2),round(rx+OW/2),round(ry+OH/2)))
base=Image.new('RGBA',(OW,OH),bg); base.alpha_composite(crop)
base.convert('RGB').save(out)
print('ok',out)
