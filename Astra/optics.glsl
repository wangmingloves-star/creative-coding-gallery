in vec2 uv;
out vec4 outColor;
uniform vec2 pointer;
float line(float d,float w){return 1.-ease(w-.5/res.y,w+.65/res.y,abs(d));}
float arc(vec2 p,float r,float w){return line(length(p)-r,w);}
float seg(vec2 p,vec2 a,vec2 b){
    vec2 v=b-a; return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
}
void main(){
    vec2 p=origin(uv);
    vec3 c=vec3(0.);
    float a=chart(), b=instr(), m=s(10.68,11.73), stop=s(18.46,19.11);
    float swp=mix(.387,.98,s(7.,9.32));
    float atlas=s(6.94,7.98)*(1.-s(10.64,11.69));
    vec3 frost=vec3(.49,.75,1.);
    float u=uv.x,v=uv.y;
    if(a>0.){
        vec2 q=p-vec2(.32,-.007);
        float r=length(q), ang=atan(q.y,q.x);
        float field=1.-ease(.31,.61,r);
        float rings=0.;
        for(int j=1;j<6;j++){
            rings+=arc(q,float(j)*.113,.00035)*.12;
        }
        float fine=fract((ang+.013*t)*180./pi)-.5;
        float thick=fract((ang+.013*t)*18./pi)-.5;
        rings+=line(r-.448,.005)*(1.-ease(.026,.091,abs(fine)))*.41;
        rings+=line(r-.444,.012)*(1.-ease(.004,.012,abs(thick)))*.6;
        q=rot(.20+.02*t)*q;
        float grid=0.;
        for(int i=0;i<6;i++){
            vec2 qr=rot(pi*float(i)/6.)*q;
            grid+=line(qr.x,.00031)*.068;
        }
        c+=atlas*frost*field*(rings+grid);
        float vgt=ease(.1,.26,v)*(1.-ease(.76,.90,v))*ease(.404,.47,u)*(1.-ease(.898,.97,u));
        c+=ice*atlas*vgt*exp(-abs(u-swp)*61.)*.39;
        c+=frost*atlas*vgt*line(u-swp,.00042)*.71;
        for(int j=0;j<7;j++){
            float y=.712-.067*float(j);
            c+=a*m*frost*vgt*line(v-y,.00045)*.19;
        }
    }
    vec3 nect=vec3(1.,.67,.31);
    for(int j=0;j<7;j++){
        vec4 st=stars[j];
        vec2 vtx=origin(st.xy), q=p-vtx;
        float r=length(q);
        float age=st.w, hit=st.z;
        float index=float(j);
        float found=ease(-.045,.012,swp-st.x);
        float early=(1.-s(3.54,3.98));
        float on=early+(a+b)*(1.-stop);
        float glow=.13+.87*found;
        float powr=early*(.58+hit*1.83)+a*glow*.84+b*(.58+hit*1.28);
        powr*=1.-stop;
        vec3 star=mix(vec3(.47,.73,1.),vec3(1.,.71,.34),hit);
        if(j==3 || j==4) star=mix(vec3(1.,.68,.43),vec3(1.,.87,.69),hit);
        float size=.013+.005*powr+.007*hit;
        if(early+a+b>.0){
            float ang=.07*sin(t*.36+index);
            c+=bright(rot(ang)*q,size,star*powr);
            c+=star*powr*exp(-r*126.)*1.72;
            vec2 ray=abs(rot(ang)*q);
            c+=star*powr*.82*exp(-min(ray.x,ray.y)*1330.-r/(size*1.54));
            c+=star*powr*max(0.,1.-r*235.)*2.;
            if(age>=0.&&age<1.6){
                float ring=.012+.136*(1.-exp(-2.35*age));
                c+=nect*arc(q,ring,.00068)*exp(-age*3.8)*on;
                c+=nect*.22*exp(-abs(r-ring)*134.)*exp(-age*4.)*on;
            }
        }
        if(a>0.){
            float k=a*found;
            float rad=.024+.04*(1.-found)+.002*sin(index+t*3.);
            c+=frost*arc(q,rad,.00051)*.69*k;
            vec2 ab=abs(rot(.10*t+.18)*q);
            float crosshair=line(min(ab.x,ab.y),.00055)*line(max(ab.x,ab.y)-rad,.0054);
            c+=frost*crosshair*k;
            if(j<6){
                vec2 next=origin(stars[j+1].xy);
                float vis=ease(-.026,.018,swp-u);
                float li=line(seg(p,vtx,next),.0006);
                c+=mix(ice,nect,m)*li*.52*a*vis;
            }
        }
        if(m*a+b>0.){
            float stren=m*a*.36+b*.82;
            float wave=.005*hit*sin(q.y*48.-age*34.)*cos(q.y*12.)*exp(-abs(q.y)*2.);
            float width=abs(q.x-wave);
            float fade=exp(-abs(q.y)*(2.65-hit))*ease(.97,.66,v)*ease(.0,.17,v);
            c+=star*fade*stren*((.70+hit*1.8)*line(width,.00067)+(.22+hit*.72)*exp(-width*131.));
            if(b>0.){
                c+=arc(q,.026+.007*hit,.00078)*b*star*(.53+hit);
                c+=arc(q,.037+.018*hit,.00053)*b*star*(.23+.78*hit);
            }
        }
    }
    if(t<4.72||t>6.25&&t<7.6){
        float flash=.98*exp(-sq((t-3.973)/.118))+.04*exp(-sq((t-6.885)/.145));
        vec2 centre=mix(origin(stars[3].xy),vec2(-.036,sunY()-.5),s(3.5,4.));
        c+=flash*vec3(.77,.8,.99)*(.38+2.5*exp(-length(p-centre)*3.));
        c+=warp()*(1.-s(4.,4.56))*bright(p-centre,.142,vec3(2.14,1.27,.66));
    }
    if(b>.0){
        float w=b*s(14.53,14.86)*(1.-s(18.26,18.64));
        vec2 q=p-origin(pointer);
        c+=nect*w*(arc(q,.013,.0011)*1.9+.83*exp(-length(q)*91.));
    }
    if(t>22.55){
        float end=finale();
        float a0=-.235+.045*(t-25.);
        float tx=s(23.5,25.)*(1.-s(25.,26.14));
        c+=bright(p,.053+tx*.037,vec3(.53,.74,1.22))*tx;
        c+=ice*tx*exp(-abs(p.y)*206.-abs(p.x)*2.5)*.68;
        for(int j=0;j<2;j++){
            float phi=(t-25.)*.21+.19+float(j)*pi;
            float xi=.66+.028*sin((t-15.)*.9);
            vec3 ring=vec3(cos(phi)*.602,.0,sin(phi)*.602);
            ring.yz=rot(xi)*ring.yz;
            ring.xy=rot(a0)*ring.xy;
            vec2 pr=ring.xy*2.35/(2.35-ring.z)+vec2(0.,.072);
            c+=bright(p-pr,.051,j==0?nect:ice)*.69*end;
        }
    }
    outColor=vec4(c,0.);
}
