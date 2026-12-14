in vec3 lightColor;
in float starKind;
out vec4 outColor;
void main(){
    vec2 q=layer>1.5&&layer<2.5?vec2(0.):gl_PointCoord*2.-1.;
    float k=exp(-dot(q,q)*3.9);
    if(starKind>.5)k+=.21*exp(-22.*abs(q.x*q.y));
    outColor=vec4(k*lightColor,0.);
}
