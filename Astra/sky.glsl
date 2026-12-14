in vec2 uv;
out vec4 outColor;

vec3 gas(vec2 p,float f){
    vec2 q=p*vec2(2.4,3.8);
    vec2 edge=vec2(fastfb(q*1.4+vec2(.012*t,0)),fastfb(2.*q.yx-3.3))-.5;
    float d=fb(2.8*q+edge*2.8-t*.014);
    float k=fb(5.4*q+edge*3.+d*1.7);
    float dust=fb(q*3.+edge*2.-d+.01*t);
    float y=p.y+.15*(d-.5)+.05*(k-.5)+edge.x*.27;
    float b=exp(-abs(y)*7.);
    vec3 neb=mix(vec3(.125,.105,.36),vec3(.051,.185,.39),ease(-.4,.35,p.x+f*.28));
    vec3 hot=mix(vec3(.78,.34,.23),vec3(.21,.6,.98),ease(-.07,.29,p.x+f*.5+edge.x));
    float rip=sat(1.64*dust-.29);
    vec3 c=neb*(.15+b*2.5)*max(0.,sq(d)*1.65-.098)*(.25+k);
    c+=hot*pow(max(0.,d*.72+k*.7-.42),2.85)*b*2.4;
    c+=hot*b*b*.083*sq(k);
    c*=.19+1.5*rip*rip;
    return c;
}
vec3 lakeSky(vec2 p){
    vec3 c=vec3(.0015,.0049,.018);
    c+=vec3(.009,.031,.091)*exp((p.y-.28)*2.65);
    vec2 g=rot(.49)*p-vec2(.13,-.09);
    c+=gas(g,0.)*(1.-ease(.07,.32,p.y))*.62;
    float horizon=exp(-abs(.305-p.y)*9.);
    float d=abs(p.x-.04);
    c+=vec3(.06,.16,.26)*horizon+vec3(1.27,.43,.19)*exp(-d*3.8)*horizon;
    c+=vec3(1.8,.53,.176)*exp(-abs(p.y-.305)*38.-d*7.);
    return c;
}
vec3 valley(vec2 uv){
    float time=t*.026+.27*pow(s(3.1,4.),3.);
    vec2 p=origin(uv);
    float level=.315-.018*time;
    float h=p.y-level;
    float ref=float(h>0.);
    float wav=0.,w2=0.;
    if(h>0.){
        vec2 q=vec2(p.x*.47,1.)/(h+.029);
        wav=fastfb(q*vec2(.98,6.)+vec2(0.,1.5*t));
        w2=fastfb(q*vec2(1.4,11.)+vec2(t*.14,-1.55*t));
        p.x+=(wav-.49)*.03;
        p.y=level-h+.33*(wav+w2-1.)*(h+.01);
    }
    p=(p-vec2(.045,-.02))/(1.+time)+vec2(.045,-.02);
    vec3 c=lakeSky(p);
    for(int i=0;i<6;i++){
        float j=float(i);
        float x=p.x+time*.025*j;
        float a=abs(x+.08*sin(j*4.2)-.035);
        float m=fastfb(vec2(x*5.,39.2*j+.75));
        float detail=fb(vec2(13.*x,48.*j+284.));
        float lift=.032+.036*j;
        float side=ease(.023+j*.054,.65+j*.016,a);
        float range=.32-.026-.009*(5.-j)-.03*(m-.45)+.004*j;
        range-=side*(lift+.29*(m-.46))+.124*(detail-.5)*(.27+side);
        range+=.037*ease(-.16,-.66,x);
        float lim=(level+.02)/(1.+time)-.02;
        range=mix(range,lim-.002*(6.-j),1.-ease(j*.054,j*.054+.24,a));
        range=min(lim-.0005,range);
        float b=ease(-.00065,.00065,p.y-range);
        float light=exp(-.64*j);
        vec3 rock=vec3(.0006,.0017,.006)+vec3(.035,.082,.153)*light;
        rock+=vec3(.42,.149,.08)*light*exp(-3.4*a);
        rock+=vec3(.035,.039,.048)*(detail-.38)*light;
        rock+=vec3(.027,.068,.112)*light*exp(-abs(range-.33)*16.);
        c=mix(c,rock,b);
    }
    if(h>0.){
        c*=vec3(.42,.51,.64)*(.68+.65*w2);
        c+=vec3(.075,.065,.084)*pow(wav,5.);
        c+=vec3(.97,.346,.099)*exp(-abs(p.x-.04)*22.)*(.085+pow(max(0.,w2*1.16+wav*.52-.655),4.)*2.8)*exp(-5.2*h);
    }
    return c;
}
vec3 dawn(vec2 p){
    // Sun grazing the atmospheric limb, with a cloud layer rolling towards the camera.
    float dt=t-4.;
    float cy=sunY();
    float r=1.76+.22*dt;
    vec2 q=p-vec2(.023,cy-.5+r);
    q=rot(-.09+.022*dt)*q;
    float alt=length(q)-r;
    float x=p.x+.036;
    float dist=length(vec2(x*.7,alt));
    vec3 c=vec3(.001,.003,.010)+vec3(.015,.047,.10)*exp(-abs(alt)*4.);
    c+=gas(rot(-.42)*p+vec2(.36,.3),-1.0)*.19;
    vec3 rim=mix(vec3(1.1,.42,.127),vec3(.085,.383,.906),ease(.09,.59,abs(x)));
    vec3 light=mix(vec3(.99,.59,.327),vec3(.096,.42,.99),ease(.07,.53,abs(x)));
    float a=max(alt,0.);
    c+=rim*.51*exp(-a*17.-abs(x)*1.4)+light*.08*exp(-a*5.);
    c+=rim*2.7*exp(-a*87.)+light*3.4*exp(-a*420.);
    c+=sun*.65*exp(-dist*8.);
    if(alt<.0){
        float h=-alt;
        float z=sqrt(h*2.*r);
        vec2 st=vec2(atan(q.x,-q.y)*r,z)*4.8;
        st.y-=.36*dt;
        st.x+=.17*dt;
        float m=fastfb(st*1.7);
        float n=fb(4.*st+2.6*m);
        float shadow=fb(4.*st+2.6*m-vec2(.0,.098));
        float cloud=ease(.36,.66,n);
        float rough=.16+.5*cloud+max(0.,(n-shadow))*7.;
        c=vec3(.00048,.0015,.0045)+vec3(.012,.027,.056)*rough*exp(-h*6.);
        c+=light*exp(-h*54.-abs(x)*.92)*(.19+rough);
        c+=light*exp(-h*12.-abs(x)*5.)*(.08+2.3*rough)*(.44+.76*cloud);
        c+=light*exp(-h*256.);
    }
    float sunBlur=.88+.12*sin(dt);
    c+=bright(vec2(x,alt-.004),.052*sunBlur,vec3(1.61,.94,.41));
    c+=vec3(1.8,.65,.194)*exp(-abs(alt)*210.-abs(x)*5.7);
    c+=vec3(.44,.167,.043)*exp(-abs(p.y-(cy-.503))*350.-abs(x)*1.64);
    return c;
}
vec3 space(vec2 p){
    float k=chart(),l=instr(),w=wide(),z=finale();
    float f=t*.016+.15*s(13.8,15.)+.21*s(18.4,19.7);
    vec2 q=rot(.52-.088*f)*p+vec2(-.17+f*.43,-.12+.14*f);
    vec3 c=vec3(.0011,.003,.011);
    c+=gas(q,.8)*(.19*k+.081*l+.024*w+.019*z+.019);
    c+=vec3(.004,.024,.072)*exp(-2.8*length(p-vec2(.45,-.12)));
    c+=vec3(.052,.065,.165)*sq(p.y+.43)*(.15+.36*l);
    c+=vec3(.022,.12,.21)*exp(-abs(p.y-.21)*12.-abs(p.x)*2.7)*l;
    c+=vec3(.013,.036,.092)*exp(-abs(p.y+.02)*3.-abs(p.x-.036)*2.4)*w;
    c*=1.-.61*s(20.74,21.65)*(1.-s(23.43,24.34))*exp(-sq(p.x/.34));
    c*=1.-k*.78*(1.-ease(-.24,.06,p.x));
    return c;
}
void main(){
    vec2 p=origin(uv);
    vec3 c;
    if(t<3.98) c=valley(uv);
    else if(t<6.62) c=dawn(p);
    else if(t<7.38){
        float h=length(p-vec2(-.036,.057));
        float lens=h-1.45*s(6.62,7.38)+.04;
        vec2 z=p*(1.-.13*exp(-abs(lens)*13.));
        c=mix(dawn(z),space(z),ease(.09,-.112,lens));
        c+=vec3(.26,.54,.87)*(.17*exp(-abs(lens)*9.)+.61*exp(-abs(lens)*85.)+.5*exp(-abs(lens)*420.));
    }else c=space(p);
    outColor=vec4(c,1.);
}
