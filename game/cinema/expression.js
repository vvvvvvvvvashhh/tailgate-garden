import {T,PI,sin,cos,clamp,bell,smooth,flat} from './kit.js';
// Two eye sockets, radius, lip center, mouth half-width. Rest coordinates in fractions of height.
const marks={
 coachrig:[[-.068,.714,.218],[.069,.722,.225],.036,[.009,.627,.24],.055],
 collectorrig:[[-.17,.75,.173],[-.054,.75,.168],.038,[-.109,.651,.151],.062],
 journalrig:[[-.071,.737,.181],[.085,.737,.178],.048,[.009,.612,.152],.069],
 monsoon:[[-.091,.499,.484],[-.065,.499,.484],.011,[-.077,.466,.475],.013],
 bossdeluxe:[[-.048,.726,.376],[.039,.727,.385],.028,[-.007,.666,.387],.046],
 marzipan:[[-.037,.572,.398],[.011,.572,.398],.017,[-.013,.532,.408],.032],
 solstice:[[-.029,.432,.211],[.022,.432,.211],.016,[-.004,.392,.213],.019],
 breaker:[[-.027,.712,.09],[.054,.712,.086],.023,[.015,.661,.09],.028]
};
export function perform(id,node,npc=false,height=1){
 if(!marks[id])return null;
 const g=node.geometry,src=marks[id],m=node.material;
 let inverse=new T.Matrix3();
 if(npc){
  if(!g.attributes.bindFace)g.setAttribute('bindFace',flat(id).g.attributes.position.clone());
  // The node is still in its neutral pose. Transform the millimetre-scale face offsets to skin coordinates.
  inverse.setFromMatrix4(node.matrixWorld).invert().multiplyScalar(height)
 }else g.setAttribute('bindFace',g.attributes.position.clone());
 const joy={value:0},head={value:new T.Vector4()},direction={value:new T.Vector2()},tint={value:id==='coachrig'?new T.Color(0x11323f):new T.Color(0x332139)};
 const before=m.onBeforeCompile.bind(m);
 m.customProgramCacheKey=()=> 'expression-'+id+(npc?'-actor':'-cab');
 m.onBeforeCompile=shader=>{
  before(shader);
  Object.assign(shader.uniforms,{
   head,direction,joy,irisInk:tint,eyeL:{value:new T.Vector4(...src[0],src[2])},eyeR:{value:new T.Vector4(...src[1],src[2])},lip:{value:new T.Vector4(...src[3],src[4])},towardBind:{value:inverse}
  });
  const data=`uniform vec4 eyeL,eyeR,lip,head;uniform float joy;uniform vec2 direction; varying vec3 facePos;\n`;
  shader.vertexShader=data+`attribute vec3 bindFace;uniform mat3 towardBind;\n`+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   facePos=bindFace;
   vec4 eye=bindFace.x<(eyeL.x+eyeR.x)*.5?eyeL:eyeR;
   vec3 q=(bindFace-eye.xyz)/eye.w;
   vec3 delta=vec3(0.);
   float nearEye=1.-smoothstep(.83,1.84,length(q*vec3(.87,.84,.48)));
   float signX=eye.x<lip.x?-1.:1.;
   float brow=1.-smoothstep(.23,1.04,length((q-vec3(0.,1.31,-.41))*vec3(.741,1.4,.5)));
   delta.y+=eye.w*(nearEye*(q.y*(head.y*.232-head.z*.876)+head.y*.057)+brow*(head.y*.292+head.w*(-.24+.321*signX*q.x)));
   delta.z+=nearEye*eye.w*(head.y*.244-head.z*.044);
   vec3 mouth=(bindFace-lip.xyz)/lip.w;
   float weight=1.-smoothstep(.86,1.66,length(mouth*vec3(.93,.923,.534)));
   float jaw=1.-smoothstep(-.331,.021,mouth.y);
   delta.y+=weight*lip.w*(head.x*(.081-.743*jaw)+.133*head.w*(abs(mouth.x)-.72));
   delta.z+=weight*lip.w*(.071-.196*jaw)*head.x;
   delta.x-=weight*lip.w*mouth.x*.181*head.y;
   delta.x+=weight*lip.w*mouth.x*.253*joy;
   delta.y+=weight*lip.w*joy*(.492*smoothstep(.04,1.192,abs(mouth.x))-.124);
   delta.y+=nearEye*eye.w*joy*(.157-.09*q.y);
   transformed+=towardBind*delta;
  `);
  shader.fragmentShader=data+'uniform vec3 irisInk;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec4 e=facePos.x<(eyeL.x+eyeR.x)*.5?eyeL:eyeR;
   vec3 hit=(facePos-e.xyz)/e.w;
   vec2 zz=hit.xy;
   float cap=1.-smoothstep(.86,1.094,length(hit*vec3(1.,1.,.54)));
   float catchLight=0.;
   if(cap>.001){
    float old=smoothstep(.024,.261,diffuseColor.g);
    float ball=1.-smoothstep(.713,.994,length(zz));
    float paint=cap*mix(old,1.,ball);
    vec2 pupil=zz-vec2((e.x>lip.x?-.12:.12)+direction.x,direction.y);
    float L=length(pupil);
    float size=.352-.096*head.y+.041*head.w;
    vec3 green=mix(vec3(.588,.487,.284),vec3(.897,.798,.517),smoothstep(-.85,.2,zz.y));
    vec3 iris=mix(vec3(.002,.004,.009),irisInk,smoothstep(.68*size,.97*size,L));
    vec3 color=mix(iris,green,smoothstep(size-.019,size+.039,L));
    diffuseColor.rgb=mix(diffuseColor.rgb,color,paint);
    catchLight=(1.-smoothstep(.079,.129,length(pupil-vec2(-.099,.104))))*cap*(1.-head.z);
   }
  `).replace('#include <opaque_fragment>',`outgoingLight+=vec3(1.884,2.07,2.33)*catchLight;
   #include <opaque_fragment>`)
 };
 return (t,phase=0,level=0,acting=null)=>{
  const a=t*3.639+phase,shock=acting?.shock??clamp(level),b=shock*.923;
  const blink=acting?.blink??smooth(.987,.999,sin(1.837*t+phase))*.778*(1.-shock);
  const jaw=acting?.jaw??(.187+.262*sin(a*1.31)+.076*sin(a*3.667)+b*.773);
  const growl=acting?.anger??(.368+.47*cos(t*2.156+phase))*(1.-b);
  joy.value=acting?.joy||0;
  head.value.set(jaw,b,blink,growl);
  direction.value.set(acting?.x??.17*sin(t*2.81+phase),acting?.y??(.076*cos(t*4.17+phase)+.1*b))
 }
}
