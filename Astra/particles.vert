out vec3 lightColor;
out float starKind;
uniform float density;
uniform sampler2D clef;
vec3 palette(float f){
    return mix(mix(vec3(.107,.39,1.),vec3(.67,.886,1.),ease(.07,.64,f)),vec3(1.,.41,.124),ease(.65,.94,f));
}
void emit(vec2 p,float size,float focus,vec3 lum){
    gl_Position=vec4(p*2./ar,0.,1.);
    float sz=max(1.42,(size+focus)*res.y/1080.);
    gl_PointSize=sz;
    lightColor=lum*sq((size*res.y/1080.)/sz);
}
void hide(){gl_Position=vec4(4.,4.,0.,1.); gl_PointSize=1.; lightColor=vec3(0.);}
void main(){
    float id=float(gl_VertexID);
    vec3 a=rand3(id+8.13),b=rand3(id*1.3+10.61),c=rand3(id*2.29+311.65);
    starKind=0.;
    if(layer<.5){
        // Dust in perspective, with parallax and a distribution of stellar magnitudes.
        float vel=.035*t+.24*s(3.18,4.2)+.24*s(6.43,7.78)+.22*s(14.,15.63)+.54*s(18.55,20.37)+.4*s(23.,25.21);
        float z=fract(a.z-vel)+.073;
        vec2 p=(a.xy-.5)*vec2(2.1,1.26);
        p=rot(.006*t-.15*wide())*p;
        p/=z;
        float mag=pow(b.x,17.);
        float k=.97;
        if(t<4.) k=1.-ease(.62,.81,p.y+.5+abs(p.x)*.17);
        else if(t<7.) k=1.-ease(-.02,.084,p.y+.5-sunY()-.21*p.x*p.x);
        else k=.38-.29*chart()*(1.-ease(-.13,.15,p.x))+.23*instr()-.18*finale();
        float fade=ease(1.07,.81,z)*k;
        float light=(.122+5.3*mag)*(.76+.24*sin(t*(1.+a.z*1.8)+b.z*23.))*(.32+b.y);
        light*=fade*(1.-.58*ease(.4,.04,z));
        float focus=12.*ease(.22,.04,z);
        float size=(1.4+mag*2.45)*(.48+.79*(1.3-z));
        vec3 color=palette(c.z*.86+.10);
        if(b.y>.85&&mag>.7) starKind=1.;
        emit(p,size,focus,color*light);
        return;
    }
    if(layer<1.5){
        int i=int(mod(id,7.));
        vec4 st=stars[i];
        float age=st.w-a.z*.19;
        if(age<0.||age>2.2){ hide(); return; }
        float r=(1.-exp(-age*2.4))*(.012+.137*sq(b.x));
        vec2 v=vec2(cos(a.x*pi*2.),sin(a.x*pi*2.));
        vec2 p=origin(st.xy)+r*v;
        p.y+=age*age*.022+sin(t*2.+b.y*12.)*age*.01;
        float alpha=exp(-age*2.9)*sq(c.x);
        emit(p,.85+1.72*sq(a.y),sq(c.z)*3.,mix(ice,vec3(1.,.63,.27),b.z)*alpha*2.3);
        return;
    }
    if(layer<2.5){
        float tau=s(3.09,3.98)*(1.-s(4.,4.17))+.53*s(6.48,7.)*(1.-s(7.,7.35));
        float side=mod(id,2.);
        float lid=floor(id*.5);
        a=rand3(lid+80.24);
        b=rand3(lid*1.51+7.36);
        float az=a.x*2.*pi;
        float r=pow(a.y,1.24)*(.5+tau*1.5);
        vec2 p=vec2(cos(az),sin(az))*r*(1.+side*tau*pow(b.y,2.)*.46);
        vec2 ctr=mix(origin(stars[3].xy),vec2(-.036,sunY()-.50),s(3.51,4.));
        if(t>5.)ctr=vec2(-.036,sunY()-.50);
        emit(p+ctr,1.,0.,palette(b.z)*(.38+.36*b.x)*sq(tau)*r*side);
        return;
    }
    // An actual 3D cloud. Each particle keeps its phase as a vibrating sheet
    // becomes a spiral seen edge-on and then an inclined, slowly revolving ring.
    float w=wide(),end=finale(),turn=s(20.27,22.83),settle=s(22.45,25.45);
    float since=t-15.;
    float j=floor(a.x*52.);
    float fil=j/52.;
    float u=a.y;
    float group=floor(a.z*4.);
    float radial=b.x+b.y+c.x+c.y-2.;
    float disperse=(.0017+.003*fil+.012*pow(b.z,6.)+.10*pow(c.z,22.));
    float lin=2.*u-1.;
    float phase=since*.96;
    float x=lin*1.28;
    float theta=fil*2.*pi;
    float wig=sin(phase+3.3*x+theta*.42+group*1.3);
    float osc=sin(5.*x-2.7*phase+fil*2.7+group*.27);
    float k=.052+.009*beat+.158*w;
    float shift=phase+.97*group+fil*1.54;
    float y=k*(wig+.48*osc+.38*sin(8.4*x+theta*.25+shift))
            +(.235-.243*w)+.5*disperse*radial;
    float z=.29*cos(shift*.72+x*1.9+group)+.31*(fil-.5)+disperse*(c.y-.5)+.025*osc;
    vec3 d=vec3(x,y,z);
    d.yz=rot(w*(.50+.67*sin(t*1.25)))*d.yz;
    d.xy=rot(.32*sin((t-19.35)*1.62)*w)*d.xy;
    d.z+=.48*sin((t-18.65)*1.55)*w;
    float angle=u*2.*pi+.22*since+group*1.58;
    float radius=.12+.826*pow(fil,1.15)+radial*disperse;
    float da=theta*.54+phase*.64;
    float spir=angle+.66*sin(angle*2.+5.65*radius+da*.06)+radius*4.38;
    float elev=.095*sin(spir*2.+phase+radius*6.)+.11*(c.x-.5)*pow(fil,2.);
    float dist=radius+.035*sin(5.*spir+da)+disperse*radial;
    float band=(fil-.5)*(.019+.055*sq(sin(angle*2.+phase*.63+group*.9)))+.001*radial;
    float rad=.603+band+(.002+.031*pow(b.z,6.)+.19*pow(c.z,19.))*radial;
    float phi=mix(spir,angle+3.5,settle);
    dist=mix(dist,rad,settle);
    elev=mix(elev,.006*(fil-.5)+.024*sin(3.*angle+phase*.45+group*.50)+.012*radial*pow(b.z,5.),settle);
    vec3 ring=vec3(cos(phi)*dist,elev,sin(phi)*dist);
    ring.yz=rot(mix(.42+.19*sin(phase*.75),.66+.028*sin(phase*.9),settle))*ring.yz;
    ring.xy=rot(mix(.38-.72*sin((t-21.8)*.96),-.235+.045*(t-25.),settle))*ring.xy;
    vec3 pos=mix(d,ring,turn);
    float key=ease(20.18,21.40,t-.32*c.z)*(1.-ease(23.26,24.29,t-.21*b.y));
    float glyph=0.;
    if(gl_VertexID<131072 && t>20.18 && t<24.54){
        vec4 samplePt=texelFetch(clef,ivec2(gl_VertexID%512,gl_VertexID/512),0);
        vec2 g=vec2(dot(samplePt.xy,vec2(1.,256.)),dot(samplePt.zw,vec2(1.,256.)))/257.-.5;
        float puff=.74+.085*sin((t-21.6)*.92);
        float mist=pow(c.z,8.);
        g*=puff;
        vec3 note=vec3(g,.021*radial);
        note+=vec3(cos(phase*2.+id),sin(phase*2.+id),b.z-.5)*(.0015+.034*mist*b.y);
        note.xz=rot(.47*(t-22.47))*note.xz;
        note.xy=rot(.07*(t-22.57))*note.xy;
        pos=mix(pos,note,key);
        pos.xy=rot((1.-key)*key*2.71*(c.z-.5))*pos.xy;
        glyph=key;
    }
    float far=2.35-pos.z;
    vec2 p=pos.xy*2.35/far;
    p.y+=.072*settle;
    float blur=pow(abs(pos.z+.12),2.)*(2.1+4.*w)+16.*pow(b.z,16.)*sq(c.z);
    float sparkle=pow(c.y,17.);
    float lum=.18+.43*sq(b.x)+1.74*sparkle;
    float grad=.45+.48*sin(shift*.91+x*2.7+.82*sin(phase*.5+x));
    grad=mix(grad,.56+.44*sin(phi*2.+phase*.27+.48*fil),turn);
    float hot=pow(sat(grad),4.);
    vec3 color=palette(.04+.82*grad+.11*c.x);
    color*=.68+2.*hot+.48*sq(fil);
    color=mix(color,vec3(1.,.75,.45)*1.83,sq(hot)*.72);
    float alpha=s(13.52,15.68)*(.18+.18*beat+.25*w+.08*settle);
    alpha*=.48+.47*sq(sin(theta*2.+group+phase*x))+sq(sparkle);
    alpha*=mix(1.,.2+.64*pow(abs(cos(phi-.16)),3.),settle);
    alpha*=1.-(.41+.52*exp(-abs(p.x)*4.))*key;
    vec3 gilded=mix(vec3(1.,.39,.078),vec3(1.,.93,.71),.52+.47*sin(16.*pos.y+since*3.+a.x));
    color=mix(color,gilded,glyph);
    alpha=mix(alpha,1.71*(.5+sq(a.x)*1.4+.24*beat),glyph*glyph);
    emit(p,(.83+sq(b.y)*.93+.8*sparkle+.70*glyph)*2.35/far,blur,lum*color*alpha*density);
}
