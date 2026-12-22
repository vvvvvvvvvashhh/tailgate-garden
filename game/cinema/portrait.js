// The driver's eyes are part of a single Tripo head mesh.
// Work in the rest pose, so the cornea and upper lid travel with the deforming head.
export function portrait(face,m){
 const gaze={value:0},blink={value:0},wink={value:0};
 face.setAttribute('restPose',face.attributes.position.clone());
 const skin=m.onBeforeCompile.bind(m);
 m.customProgramCacheKey=()=> 'driver-cornea';
 m.onBeforeCompile=shader=>{
  skin(shader);
  Object.assign(shader.uniforms,{gaze,blink,wink});
  shader.vertexShader='attribute vec3 restPose; varying vec3 portraitV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nportraitV=restPose;');
  shader.fragmentShader=`
  varying vec3 portraitV; uniform float gaze, blink, wink;
  `+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 spark=vec3(0.);
    if(portraitV.z>.031&&portraitV.y>.592&&portraitV.y<.721&&abs(portraitV.x)<.156) {
     bool R=portraitV.x>.021;
     vec3 axis=R?vec3(.742,0.,-.67):vec3(.986,0.,-.166);
     vec3 off=portraitV-(R?vec3(.0834,.6506,.0837):vec3(-.0312,.6605,.1379));
     vec2 d=vec2(dot(off,axis),off.y+.065*off.x);
     vec2 w=d+(R?vec2(-.0143,.0008):vec2(.0121,-.0032));
     float r=length(w/(R?vec2(.040,.0321):vec2(.039,.0334)));
     float sclera=1.-smoothstep(.921,1.064,r);
     float scl=smoothstep(.28,.49,min(diffuseColor.g,diffuseColor.r))*(1.-smoothstep(1.,1.34,r));
     vec2 k=(d-vec2(gaze*.0036+(R?.006:-.005),.0015+.00093*gaze))/.0203;
     float iris=length(k);
     float old=1.-smoothstep(1.11,1.37,length(d/.0216));
     vec3 brown=mix(vec3(.107,.029,.008),vec3(.253,.075,.013),smoothstep(.93,1.,.95-.11*k.y));
     brown*=.89+.13*cos(63.*atan(k.y,k.x)+iris*9.);
     brown*=1.-.71*smoothstep(.876,1.03,iris);
     vec3 pupil=mix(vec3(.006,.003,.006),brown,smoothstep(.661,.69,iris));
     vec3 eyeColor=mix(vec3(.635,.558,.452),pupil,1.-smoothstep(.995,1.045,iris));
     float pupilMask=max(old,1.-smoothstep(.993,1.062,iris))*sclera;
     diffuseColor.rgb=mix(diffuseColor.rgb,eyeColor,pupilMask);
     float l=length(k-vec2(-.303,.434));
     float highlight=1.-smoothstep(.185,.249,l);
     float bounce=1.-smoothstep(.068,.115,length(k-vec2(.386,-.442)));
     spark=(vec3(2.41,2.156,1.82)*highlight+vec3(.724,.871,1.14)*bounce
           +vec3(.1,.18,.265)*exp(-6.*length(k-vec2(-.069,.67))))
           *sclera*(1.-smoothstep(1.1,1.5,iris));
     float a=w.x/.04;
     float closeEye=clamp(blink+(R?max(0.,-wink):max(0.,wink)),0.,1.);
     float lidY=(.0403-.0462*closeEye)-a*a*(.018-.007*closeEye);
     float upper=1.-smoothstep(-.001,.001,lidY-w.y);
     float lower=1.-smoothstep(-.001,.001,w.y+.039-.029*closeEye-a*a*.009);
     float lid=clamp(max(upper,lower)*smoothstep(.02,.42,closeEye)*max(smoothstep(.062,.227,diffuseColor.g)*(1.-smoothstep(1.25,1.46,r)),1.-smoothstep(1.068,1.224,r)),0.,1.);
     vec3 skinColor=vec3(.316,.085,.046)*(.9+.21*smoothstep(.0,.03,w.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,skinColor,lid);
     float eyeLine=1.-smoothstep(.0013,.0029,abs(w.y-lidY));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.005,.006),eyeLine*smoothstep(.01,.34,closeEye)*(1.-smoothstep(.85,1.02,abs(a))));
     spark*=(1.-lid)*(1.-smoothstep(.62,.86,closeEye));
    }
   `).replace('#include <opaque_fragment>',`
    outgoingLight+=spark;
    #include <opaque_fragment>
   `)
 };
 return (look=0,lid=0,one=0)=>{gaze.value=look;blink.value=lid;wink.value=one};
}
