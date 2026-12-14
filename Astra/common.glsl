uniform float t;
uniform vec2 res;
uniform vec4 stars[7];  // x, y, note energy, age
uniform sampler2D randomTex;
uniform float beat;
uniform float layer;
const float pi=3.141592654;
const vec3 ice=vec3(.32,.64,1.0), sun=vec3(1.,.49,.165);
float sat(float x){return clamp(x,0.,1.);}
float ease(float a,float b,float x){float v=sat((x-a)/(b-a));return v*v*(3.-2.*v);}
float s(float a,float b){return ease(a,b,t);}
float sq(float x){return x*x;}
mat2 rot(float a){float c=cos(a),b=sin(a);return mat2(c,b,-b,c);}
float hash(float p){return fract(52.982*fract(p*.1031)*fract(p*.2333+3.443));}
vec3 rand3(float p){
    vec3 q=fract(vec3(p)*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.xxy+q.yzz)*q.zyx);
}
float noise(vec2 p){
    vec2 q=floor(p),d=fract(p);d=d*d*(3.-2.*d);
    return textureLod(randomTex,(q+d+.5)/1024.,0.).r;
}
float fb(vec2 p){
    float val=0.,a=.51;
    for(int i=0;i<8;i++){val+=a*noise(p); p=mat2(1.61,-1.31,1.31,1.61)*p+13.81; a*=.504;}
    return val;
}
float fastfb(vec2 p){
    float val=0.,a=.53;
    for(int i=0;i<4;i++){val+=a*noise(p); p=mat2(1.61,-1.31,1.31,1.61)*p+13.81; a*=.505;}
    return val;
}
vec2 ar=vec2(16./9.,1.);
vec2 origin(vec2 p){return (p-.5)*ar;}
float flare(vec2 p,float k) {
    float d=length(p)/k;
    float radial=.0029/(.00055+d*d)+.38*exp(-d*1.15);
    float rays=.43*exp(-abs(p.x)*58./k-abs(p.y)*1.55/k)+.78*exp(-abs(p.y)*67./k-abs(p.x)*1.65/k);
    return radial+rays;
}
vec3 bright(vec2 p, float k, vec3 col) {
    float d=length(p);
    return col*flare(p,k)+col*col*.24*exp(-d/(k*2.2));
}
float warp(){return s(3.22,4.05)*(1.-s(4.,4.7));}
float wide(){return s(18.45,19.54)*(1.-s(24.2,25.1));}
float chart(){return s(6.77,7.42)*(1.-s(14.06,15.01));}
float instr(){return s(13.95,15.)*(1.-s(18.48,19.3));}
float finale(){return s(23.35,25.35);}
float sunY(){return .685-.025*(t-4.)-.065*s(3.95,5.7);}

