"""Offscreen WGL renderer for the Astra film. Uses the native display driver."""
from ctypes import *
from pathlib import Path
import numpy as np
import os
os.environ.setdefault('OMP_NUM_THREADS','1')
os.chdir(Path(__file__).resolve().parent)
u,g,gl=windll.user32,windll.gdi32,windll.opengl32
P,N,I,F,S,B = c_void_p,c_uint,c_int,c_float,c_char_p,c_ubyte
def proc(lib,name,ret,*args):
    if hasattr(lib,name):
        f=getattr(lib,name)
        f.restype=ret
        f.argtypes=args
        return f
    addr=gl.wglGetProcAddress(name.encode())
    if not addr: raise RuntimeError(name)
    return WINFUNCTYPE(ret,*args)(addr)
# A non-visible device context is enough for all framebuffer work.
wnd=proc(u,'CreateWindowExW',P,N,c_wchar_p,c_wchar_p,N,I,I,I,I,P,P,P,P)(0,'STATIC','',0x80000000,0,0,16,16,None,None,None,None)
dc=proc(u,'GetDC',P,P)(wnd)
pfd=(B*40)(40,0,1,0,37,0,0,0,0,32,0,0,0,0,0,0,8,0,0,0,0,0,0,24,8)
pf=proc(g,'ChoosePixelFormat',I,P,P)(dc,pfd)
assert pf and proc(g,'SetPixelFormat',I,P,I,P)(dc,pf,pfd)
ctx=proc(gl,'wglCreateContext',P,P)(dc)
assert ctx and proc(gl,'wglMakeCurrent',I,P,P)(dc,ctx)
proc(gl,'wglGetProcAddress',P,S)
def api(name,*args,ret=None):
    globals()[name]=proc(gl,'gl'+name,ret,*args)
api('GetString',N,ret=S)
print(GetString(7937).decode(),GetString(7938).decode(),flush=True)
api('CreateShader',N,ret=N)
api('ShaderSource',N,I,POINTER(S),P)
api('CompileShader',N)
api('GetShaderiv',N,N,P)
api('GetShaderInfoLog',N,I,P,P)
api('CreateProgram',ret=N)
api('AttachShader',N,N)
api('LinkProgram',N)
api('GetProgramiv',N,N,P)
api('GetProgramInfoLog',N,I,P,P)
api('UseProgram',N)
api('GenTextures',I,P)
api('ActiveTexture',N)
api('BindTexture',N,N)
api('TexParameteri',N,N,I)
api('TexImage2D',N,I,I,I,I,I,N,N,P)
api('TexSubImage2D',N,I,I,I,I,I,N,N,P)
api('GenFramebuffers',I,P)
api('BindFramebuffer',N,N)
api('FramebufferTexture2D',N,N,N,N,I)
api('CheckFramebufferStatus',N,ret=N)
api('Viewport',I,I,I,I)
api('GetUniformLocation',N,S,ret=I)
api('Uniform1i',I,I)
api('Uniform1f',I,F)
api('Uniform2f',I,F,F)
api('Uniform3f',I,F,F,F)
api('Uniform4f',I,F,F,F,F)
api('Uniform1fv',I,I,P)
api('Uniform4fv',I,I,P)
api('ReadPixels',I,I,I,I,N,N,P)
api('DrawArrays',N,I,I)
api('Enable',N)
api('Disable',N)
api('BlendFunc',N,N)
api('GetError',ret=N)
api('PixelStorei',N,I)
api('GenerateMipmap',N)
api('Finish')
Enable(0x8642)
Enable(0x8861)
PixelStorei(0x0D05,1)
PixelStorei(0x0CF5,1)
T,RGBA,U8,RGB=3553,6408,5121,6407
class Buffer:
    def __init__(self,w,h,hdr=True,data=None,repeat=False,mips=False):
        self.w,self.h=w,h
        self.tex=N()
        self.fbo=N()
        GenTextures(1,byref(self.tex))
        BindTexture(T,self.tex)
        for k in [10242,10243]: TexParameteri(T,k,10497 if repeat else 33071)
        TexParameteri(T,10240,9729)
        TexParameteri(T,10241,9987 if mips else 9729)
        TexImage2D(T,0,0x881A if hdr else 32856,w,h,0,RGBA,U8,None if data is None else data.ctypes.data)
        if mips: GenerateMipmap(T)
        GenFramebuffers(1,byref(self.fbo))
        BindFramebuffer(36160,self.fbo)
        FramebufferTexture2D(36160,36064,T,self.tex,0)
        assert CheckFramebufferStatus(36160)==36053
    def target(self):
        BindFramebuffer(36160,self.fbo)
        Viewport(0,0,self.w,self.h)
    def upload(self,data):
        BindTexture(T,self.tex)
        TexSubImage2D(T,0,0,0,self.w,self.h,RGBA,U8,data.ctypes.data)
    def pixels(self):
        self.target()
        a=np.empty((self.h,self.w,3),dtype='uint8')
        ReadPixels(0,0,self.w,self.h,RGB,U8,a.ctypes.data)
        assert not GetError()
        return a
def checks(shader,link=False):
    r=I()
    (GetProgramiv if link else GetShaderiv)(shader,35714 if link else 35713,byref(r))
    if not r.value:
        log=create_string_buffer(65536)
        (GetProgramInfoLog if link else GetShaderInfoLog)(shader,len(log),None,log)
        raise RuntimeError(log.value.decode())
fullscreen='''
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.0-1.0,0,1);
}'''
class Program:
    def __init__(self,frag,vert=fullscreen,common=''):
        self.p=p=CreateProgram()
        self.locs={}
        for src,stage in [(vert,35633),(frag,35632)]:
            shader=CreateShader(stage)
            code=S(('#version 430 core\n'+common+'\n'+src).encode())
            ShaderSource(shader,1,byref(code),None)
            CompileShader(shader)
            checks(shader)
            AttachShader(p,shader)
        LinkProgram(p)
        checks(p,True)
    def draw(self,target,count=3,mode=4,blend=False,**args):
        target.target()
        UseProgram(self.p)
        if blend:
            Enable(3042)
            BlendFunc(1,1)
        else: Disable(3042)
        slots=0
        for name,v in args.items():
            if name not in self.locs:
                self.locs[name]=GetUniformLocation(self.p,name.encode())
            loc=self.locs[name]
            if loc<0: continue
            if isinstance(v,Buffer):
                ActiveTexture(33984+slots)
                BindTexture(T,v.tex)
                Uniform1i(loc,slots)
                slots+=1
            elif isinstance(v,tuple):
                [None,None,Uniform2f,Uniform3f,Uniform4f][len(v)](loc,*v)
            elif isinstance(v,np.ndarray):
                (Uniform4fv if v.ndim==2 else Uniform1fv)(loc,len(v),v.ctypes.data)
            else: Uniform1f(loc,float(v))
        DrawArrays(mode,0,count)
if __name__=='__main__':
    screen=Buffer(800,450,False)
    test=Program('in vec2 uv; out vec4 color; void main(){ color=vec4(uv,.5,1); }')
    test.draw(screen)
    print(screen.pixels()[200,500])

