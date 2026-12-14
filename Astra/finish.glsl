in vec2 uv;
out vec4 outColor;
uniform sampler2D scene, b0,b1,b2,b3,b4,titles;
vec3 aces(vec3 x){
    return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
float dither(vec2 p){
    vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
}
void main(){
    vec2 q=uv-.5;
    vec2 off=q*(.00057+.021*warp())*dot(q,q);
    vec3 c=vec3(texture(scene,uv+off).r,texture(scene,uv).g,texture(scene,uv-off).b);
    vec3 bloom=.16*texture(b0,uv).rgb+.135*texture(b1,uv).rgb+.123*texture(b2,uv).rgb+.121*texture(b3,uv).rgb+.107*texture(b4,uv).rgb;
    c+=bloom;
    float vignette=1.-sat(.87*dot(q,q));
    c*=vignette;
    c*=.82+.13*wide();
    if(t<4.) c*=1.-.65*exp(-sq((uv.y-.682)/.129))*exp(-sq(q.x/.32))*(1.-s(3.28,3.86));
    if(t>4. && t<7.) c*=1.-.72*exp(-sq((uv.y-.24)/.204))*(1.-s(6.4,6.95))*s(4.,4.39);
    if(t>14. && t<19.) c*=1.-.68*exp(-sq((uv.y-.872)/.113))*s(14.26,14.87)*(1.-s(18.41,19.));
    c=pow(aces(c),vec3(.465));
    float lum=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(lum),c,.945);
    c+=vec3(.007,.009,.013)*(1.-lum);
    vec4 caption=texture(titles,uv);
    c=mix(c,caption.rgb,caption.a);
    float grain=dither(uv*res+fract(t*.83)*1731.)+dither(uv.yx*res+fract(t*.97)*1731.)-1.;
    c+=.017*grain;
    c*=1.-ease(29.47,30.,t);
    outColor=vec4(c,1.);
}
