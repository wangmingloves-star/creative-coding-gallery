"""Kinetic typography rendered on a 1920×1080 design grid."""
from PIL import Image,ImageFont,ImageDraw
import numpy as np
import math,cv2
from functools import lru_cache
from pathlib import Path
cv2.setNumThreads(1)
fonts={'cn':'NotoSansSC-VF.ttf','poem':'NotoSerifSC-VF.ttf','ui':'segoeui.ttf','med':'seguisb.ttf','light':'segoeuil.ttf','title':'segoeuisl.ttf','mono':'consola.ttf','caps':'GOTHIC.TTF','serif':'BASKVILL.TTF'}
white=(251,251,249)
gold=(255,210,147)
blue=(176,217,251)
cream=(255,244,221)
def setup(w,h):
    global W,H,R
    W,H,R=w,h,w/1920
@lru_cache(maxsize=80)
def font(name,size,weight):
    f=ImageFont.truetype('C:/Windows/Fonts/'+fonts[name],size)
    if name in ['poem','cn']:f.set_variation_by_axes([weight])
    return f
@lru_cache(maxsize=500)
def stamp(text,name,size,weight,track):
    scale=2*R
    f=font(name,round(size*scale),weight)
    m=size*scale
    w=f.getlength(text)+max(0,len(text)-1)*track*scale
    im=Image.new('L',(int(w+2*m+5),int(2.6*m+5)))
    d=ImageDraw.Draw(im)
    if not track:
        d.text((m,m*1.6),text,font=f,anchor='ls',fill=255)
    else:
        for i,x in enumerate(text):
            dx=f.getlength(text[:i])+track*i*scale
            d.text((m+dx,m*1.6),x,font=f,anchor='ls',fill=255)
    bounds=im.getbbox()
    mask=np.array(im.crop((bounds[0]-4,bounds[1]-4,bounds[2]+4,bounds[3]+4)))
    mask=cv2.resize(mask,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    return mask
def s(a,b,t):
    v=min(1,max(0,(t-a)/(b-a)))
    return v*v*(3.-2.*v)
def ease(a,b,t):
    return 1-(1-min(1,max(0,(t-a)/(b-a))))**4
def span(t,start,end,fi=.56,fo=.41):return s(start,start+fi,t)*(1-s(end-fo,end,t))
def put(label,x,y,size,alpha=1.,face='cn',weight=430,track=0,color=white,left=False,scale=1.,wipe=1.):
    if alpha<=0 or wipe<=0:return
    img=stamp(label,face,size,weight,track)
    h,w=img.shape
    x=x*R-(0 if left else w*scale*.5)
    y=y*R-h*scale*.5
    dx,dy=int(x),int(y)
    move=np.array([[scale,0,x-dx],[0,scale,y-dy]],'f')
    buf=cv2.warpAffine(img,move,(int(w*scale)+2,int(h*scale)+2),flags=cv2.INTER_LINEAR)
    if wipe<1:
        col=np.arange(buf.shape[1],dtype='f')
        mul=np.clip((wipe*1.14-col/buf.shape[1])/.14,0,1)
        buf=(buf*mul[None,:]).astype(np.uint8)
    if alpha<.999:buf=cv2.convertScaleAbs(buf,alpha=alpha)
    h,w=buf.shape
    if dx<0 or dx+w>W or dy<0 or dy+h>H: raise ValueError((label,x,y))
    roi=canvas[dy:dy+h,dx:dx+w]
    use=buf>0
    roi[use,:3]=color
    np.maximum(roi[:,:,3],buf,out=roi[:,:,3])
def rule(x,y,w,h,color,alpha):
    if alpha<=.002 or w<.1:return
    canvas[round((y-h/2)*R):round((y+h/2)*R),round(x*R):round((x+w)*R)]=(*color,round(255*alpha))
def kicker(n,label,x,y,start,end):
    a=span(t,start,end,.45)
    if a==0:return
    put('0'+str(n),x,y,30,a,'mono',track=1.5,color=gold,left=True)
    rule(x+55,y,66*ease(start+.05,start+.63,t),1.8,gold,.90*a)
    put(label,x+141,y-1,29,a,'cn',490,5,cream,True,wipe=s(start+.08,start+.63,t))
def compose(time,stars):
    global t, canvas
    canvas=np.zeros((H,W,4),dtype=np.uint8)
    t=time
    if t<4.:
        for i,letter in enumerate('星星会唱歌吗？'):
            f=.17+i*.157
            a=span(t,f,3.62,.23,.41)
            put(letter,960+85*(i-2.82),734+17*(1.-ease(f,f+.44,t)),76,a,'poem',530,color=white)
    if 4.<t<7.:
        f=ease(4.04,4.95,t)
        a=span(t,4.03,6.86,.49,.45)
        put('ChatGPT 新一代旗舰模型',960,164-18*f,42,a,'cn',460,2.5,cream)
        put('GPT-6.3 Astra',960,325-25*f,149,a,'ui',track=-1.5,scale=.976+.024*ease(4.01,6.68,t))
    if 7.<t<11.1:
        kicker(1,'图像分析',153,360,7.07,10.91)
        for i,line in enumerate(['从夜空中','找出七颗星。']):
            start=7.19+i*.13
            a=span(t,start,10.91,.4)
            put(line,147,490+111*i+28*(1-ease(start,start+.7,t)),82,a,'cn',490,1.4,white,True)
        for i,(x,y,amp,age) in enumerate(stars):
            a=span(t,7.53+i*.236,10.73,.19,.25)
            put(f'0{i+1}',1920*x-34,1080*y-36,22,a,'mono',track=1.4,color=cream)
    if 10.8<t<15.12:
        kicker(2,'编写代码',153,329,10.91,14.55)
        for i,line in enumerate(['星星越高，','音调越高。']):
            start=11.02+i*.136
            a=span(t,start,14.57,.41)
            put(line,147,463+110*i+26*(1-ease(start,start+.69,t)),82,a,'cn',490,1.4,white,True)
        a=span(t,11.39,14.50,.36)
        put('pitch',151,703,34,a,'mono',color=gold,left=True,wipe=s(11.42,11.75,t))
        put('=',266,703,34,a,'mono',color=white,left=True,wipe=s(11.71,11.8,t))
        put('scale[star.rank]',302,703,34,a,'mono',color=blue,left=True,wipe=s(11.77,12.62,t))
        for i,(x,y,amp,age) in enumerate(stars):
            a=span(t,11.58+i*.146,14.43,.28,.29)
            put(['D4','A4','B4','F#4','E5','C#5','F#5'][i],1920*x,1080*y-62,28,a,'mono',track=1,color=cream)
    if 14.4<t<19.02:
        kicker(3,'交互设计',139,112,14.53,18.76)
        a=span(t,14.86,18.81,.52,.46)
        put('轻触星光，奏出旋律。',960,933+12*(1.-ease(14.82,15.59,t)),52,a,'cn',490,5.,white)
    if t>24.94:
        a=span(t,25.0,30.2,.55,.39)
        put('ChatGPT   /   GPT-6.3',960,352+14*(1.-ease(25.,25.7,t)),42,a,'ui',track=2.1,color=cream)
        for i,letter in enumerate('ASTRA'):
            start=25.01+i*.075
            a=span(t,start,30.2,.49,.38)
            k=ease(start,start+1.89,t)
            put(letter,960+(174.+18.*k)*(i-2),534+21*(1.-k),189,a,'caps')
        a=span(t,25.65,30.2,.76,.44)
        put('从一个问题，到一件作品。',960,709,43,a,'poem',505,6.,cream)
    return canvas
