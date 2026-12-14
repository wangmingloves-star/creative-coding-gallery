"""Render 'Star Strings' as a series of GPU draws, then feed FFmpeg."""
from graphics import *
from PIL import Image,ImageDraw,ImageFont
import sys,subprocess,math,json,time
from functools import lru_cache
import argparse
opt=argparse.ArgumentParser()
opt.add_argument('--width',type=int,default=1280)
opt.add_argument('--fps',type=int,default=30)
opt.add_argument('--preview',type=float,nargs='+')
opt.add_argument('--out',default='Astra.mp4')
opt.add_argument('--quality',default='fast')
opt.add_argument('--nvenc',action='store_true')
opt.add_argument('--ss',type=float,default=1.)
opt.add_argument('--notext',action='store_true')
opts=opt.parse_args()
W=opts.width
H=W*9//16
w,h=round(W*opts.ss), round(H*opts.ss)
fps=opts.fps
if not opts.notext:
    import typeface
    typeface.setup(W,H)
def s(a,b,t):
    x=min(1,max(0,(t-a)/(b-a)))
    return x*x*(3-2*x)
def mix(a,b,k):return a+(b-a)*k
order=[0,2,3,1,5,4,6]
events=[(.35,0),(1.5,2),(2,3),(2.75,1)]+[(7.5+i*.26,n) for i,n in enumerate(order)]+json.loads(Path('score_notes.json').read_text())['notes']
main_notes=[(u,order.index(i)) for u,i in events if u>=15]
def get_keys(t):
    vals=[]
    for i,rank in enumerate(order):
        x=[.13,.26,.355,.48,.62,.75,.87][i]
        y=[.593,.436,.356,.501,.221,.302,.159][i]
        p=np.array([x,y-.061])
        p+=(p-[.53,.48])*(.026*t+.27*s(3.1,4.,t)**3)
        chart=np.array([.689+.558*(x-.5),.488+(y-.375)*.98])
        p=mix(p,chart,s(4.0,5.0,t))
        rows=np.array([.478+i*.070,.712-.067*rank])
        p=mix(p,rows,s(10.65+i*.033,11.74+i*.066,t))
        inst=np.array([x,y+.062])
        p=mix(p,inst,s(13.85+.039*i,14.96+.008*i,t))
        p=mix(p,(inst-[.5,.5])*1.62+[.5,.5],s(18.56,19.29,t))
        age=min([t-u for u,k in events if k==rank and u<=t]+[10.])
        amp=math.exp(-age*4.33)
        vals.append([*p,amp,age])
    stars=np.array(vals,dtype='f')
    pointer=np.array([.05,.58])
    last=14.44
    for u,i in main_notes:
        r=stars[i,:2]
        a=s(max(last+.045,u-.38),u,t)
        pointer=mix(pointer,r,a)
        pointer[1]-=math.sin(a*math.pi)*.061
        last=u
        if t<u:break
    return stars,tuple(pointer)
def source(path):return Path(path).read_text(encoding='utf-8')
common=source('common.glsl')
sky=Program(source('sky.glsl'),common=common)
optic=Program(source('optics.glsl'),common=common)
particles=Program(source('particles.frag'),source('particles.vert'),common)
down=Program('''
in vec2 uv;
uniform sampler2D prev;
out vec4 color;
void main(){
    vec2 d=1./vec2(textureSize(prev,0));
    vec3 sm=texture(prev,uv).rgb*.25;
    for(int i=0;i<4;i++){
        vec2 a=vec2(i%2,i/2)*2.-1.;
        sm+=texture(prev,uv+d*a*1.3).rgb*.125;
        sm+=texture(prev,uv+d*a*2.9).rgb*.0625;
    }
    color=vec4(sm,1.);
}''')
finish=Program(source('finish.glsl'),common=common)
rng=np.random.default_rng(1773)
noise=Buffer(1024,1024,False,rng.integers(0,256,(1024,1024,4),dtype='uint8'),repeat=True)
def music_points():
    # Store subpixel sample coordinates as two unsigned 16-bit channels.
    f=ImageFont.truetype('C:/Windows/Fonts/seguisym.ttf',1728)
    glyph='\U0001d11e'
    l,a,r,b=f.getbbox(glyph)
    mask=Image.new('L',(r-l,b-a))
    ImageDraw.Draw(mask).text((-l,-a),glyph,font=f,fill=255)
    mask=mask.crop(mask.getbbox())
    yy,xx=np.nonzero(np.array(mask)>96)
    j=rng.integers(0,len(xx),size=(256,512))
    q=np.stack([xx[j]-mask.width/2,yy[j]-mask.height/2],axis=2)
    vals=(q/mask.height*.98+.5)*65535
    stamp=vals.astype('<u2').view('uint8')
    return Buffer(512,256,False,np.ascontiguousarray(stamp))
clef=music_points()
scene=Buffer(w,h)
titles=Buffer(W,H,False,np.zeros((H,W,4),dtype='uint8'))
levels=[Buffer(w//(2**i),h//(2**i)) for i in range(1,6)]
target=Buffer(W,H,False)
def render(t):
    stars,pointer=get_keys(t)
    beat=max(s(u-.067,u,t)*math.exp(-max(t-u,0)*4.33) for u,_ in events)
    args=dict(t=t,res=(w,h),stars=stars,pointer=pointer,beat=beat,randomTex=noise,clef=clef)
    sky.draw(scene,**args)
    def points(layer,count,mode=0,density=1.):
        particles.draw(scene,count,mode,True,layer=layer,density=density,**args)
    points(0,46000)
    if 3.1<t<4.2 or 6.48<t<7.35:points(2,8600,1)
    if t<3.64 or 7.4<t<18.87:points(1,4900)
    if t>13.5:points(3,612000)
    optic.draw(scene,blend=True,**args)
    prev=scene
    for level in levels:
        down.draw(level,prev=prev)
        prev=level
    if not opts.notext:
        cap=typeface.compose(t,stars)
        titles.upload(cap)
    finish.draw(target,scene=scene,titles=titles,**{'b'+str(i):b for i,b in enumerate(levels)},**args)
    return target.pixels()
if __name__=='__main__':
    start=time.perf_counter()
    if opts.preview:
        folder=Path("proof")
        folder.mkdir(exist_ok=True)
        for t in opts.preview:
            im=Image.fromarray(render(t))
            im.save(folder/f'{t:05.2f}.jpg',quality=96,subsampling=0)
            print(t,round(time.perf_counter()-start,2),flush=True)
    else:
        codec=['-c:v','libx264','-preset',opts.quality,'-crf','15']
        if opts.nvenc:
            codec=['-c:v','h264_nvenc','-preset','p6','-tune','hq','-rc','vbr','-b:v','0','-cq','17','-spatial_aq','1','-aq-strength','6','-rc-lookahead','32']
        command=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(fps),'-i','-','-i','score.wav',*codec,'-g',str(2*fps),'-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-metadata','title=星弦 | ChatGPT · GPT-6.3 Astra',opts.out]
        proc=subprocess.Popen(command,stdin=subprocess.PIPE)
        try:
            for i in range(fps*30):
                data=render(i/fps)
                proc.stdin.write(data.data)
                if i%fps==0:print(i//fps,'s  elapsed',round(time.perf_counter()-start,2),flush=True)
        finally:
            proc.stdin.close()
            if proc.wait():raise RuntimeError('FFmpeg failed')
        print('Finished',round(time.perf_counter()-start,2))
