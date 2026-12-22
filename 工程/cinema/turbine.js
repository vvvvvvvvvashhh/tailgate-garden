import {T,PI,TAU,sin,cos,v,c,group,mat,hot,mesh,orb,block,ring,clamp,smooth,bake} from './kit.js';

// A real, sliding eight-leaf shutter. Units here are fractions of the tanker height.
export function turbine(gun,side){
 const hub=group(gun,0,0,.0077);
 const nickel=mat(0x95a3af,.251,.78),gunmetal=mat(0x274355,.283,.652);
 const bronze=mat(0xf4a74f,.31,.65),rubber=mat(0x0c1931,.49,.17);
 const led=hot(0x56eafa,.94),tips=hot(0xffa229,1.12);
 const stator=group(hub);
 const shell=new T.CylinderGeometry(.0564,.057,.028,80,1,true);shell.rotateX(PI*.5);
 mesh(stator,shell,gunmetal,0,0,-.002);
 const liner=new T.CylinderGeometry(.035,.038,.013,72,1,true);liner.rotateX(PI*.5);
 mesh(stator,liner,mat(0x197492,.29,.8,{side:T.DoubleSide}),0,0,.005);
 const flange=(out,inside,z,m)=>mesh(stator,new T.RingGeometry(inside,out,80),m,0,0,z);
 flange(.056,.031,.002,rubber);flange(.057,.035,.016,gunmetal);
 for(const [r,t,z,m]of[[.0567,.0031,.011,bronze],[.056,.0014,.018,nickel],[.049,.0018,.0163,nickel],[.046,.0014,.0165,led],[.0375,.0026,.0165,bronze],[.035,.0013,.0178,nickel],[.031,.0011,.003,led]]){
  ring(stator,m,r,t,[0,0,z])
 }
 for(let i=0;i<32;i++){
  const a=i*TAU/32,sn=sin(a),cs=cos(a);
  const stem=group(stator,cs*.052,sn*.052,.0176);stem.rotation.z=a;
  if(i%4===0){
   const bolt=mesh(stem,new T.CylinderGeometry(.00249,.00291,.0033,6),nickel);bolt.rotation.x=PI*.5;
   block(stem,rubber,[.00281,.00058,.00057],[0,0,.00168],0).rotation.z=.64;
  }else block(stem,i%4===2?tips:rubber,[.0035,.00258,.0011],[0,0,0],.0005);
  const mark=group(stator,cs*.042,sn*.042,.0163);mark.rotation.z=a+.33;
  block(mark,i%2?nickel:led,[.00429,.00237,.00092],[0,0,0],.00028);
 }
 bake(stator);
 // The light source is behind the blades. Its flow, impeller speed and temperature respond to pressure.
 const coolant=new T.ShaderMaterial({
  uniforms:{open:{value:0},time:{value:0},flip:{value:side?1:-1},burst:{value:0}},
  vertexShader:`varying vec2 p;void main(){p=position.xy/.036;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float open,time,flip,burst;varying vec2 p;
  void main(){
    float r=length(p),a=atan(p.y,p.x)*flip;
    float w=time*3.+open*4.;
    float x=.5+.5*sin(11.*(a+1.2*r+w*.31)+sin(r*26.-w*2.));
    float y=.5+.5*cos(5.*a+23.*r+sin(13.*a+w*3.)*.66+w*4.);
    float band=abs(fract(4.4*r+sin(a*4.+w)*.08+w*.19)-.5);
    float rim=pow(x,4.)*.7+pow(y,8.)+2.*exp(-450.*band*band);
    float rad=exp(-3.95*r*r)+.36*exp(-75.*(r-.74)*(r-.74));
    vec3 plasma=mix(vec3(.001,.095,.23),vec3(.052,1.34,2.6),rad);
    vec3 white=vec3(.77,1.15,1.42)*exp(-23.*r*r)*(open*3.+.37);
    vec3 rgb=(plasma*(.55+rim*1.19)+white)*(.243+open*1.39+burst*4.);
    gl_FragColor=vec4(rgb,1.);
  }`
 });
 mesh(hub,new T.CircleGeometry(.037,80),coolant,0,0,.0036,false);
 const rotor=group(hub,0,0,.009);
 const leaves=[],n=8;
 const bladeShape=new T.Shape();
 bladeShape.moveTo(-.031,-.0152);bladeShape.lineTo(-.031,.0048);
 bladeShape.quadraticCurveTo(-.023,.022,-.01,.0231);bladeShape.lineTo(.008,.011);
 bladeShape.lineTo(.007,-.014);bladeShape.closePath();
 const bladeGeo=new T.ExtrudeGeometry(bladeShape,{depth:.001,bevelSize:.00047,bevelThickness:.00038,bevelSegments:2,curveSegments:5});
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const leaf=group(rotor,.039*cos(a),.039*sin(a),i*.00042);
  mesh(leaf,bladeGeo,[i%2?gunmetal:nickel,rubber]);
  block(leaf,bronze,[.00127,.015,.0007],[-.029,-.004,.00178],.00018);
  block(leaf,led,[.001,.0092,.0009],[-.0264,-.004,.00172],.00018);
  leaves.push([leaf,a])
 }
 return (t,pressure,burst)=>{
  const p=clamp(pressure+.446*burst),q=smooth(.07,.96,p);
  coolant.uniforms.time.value=t;coolant.uniforms.open.value=p;coolant.uniforms.burst.value=burst;
  led.color.copy(c(0x40eaff,.143+p*1.89+burst*1.44));
  tips.color.copy(c(0xff9b22,.591+.65*sin(4*t)**2+p));
  rotor.rotation.z=(side?1:-1)*(.423*t+q*1.724);
  for(const [leaf,a]of leaves)leaf.rotation.z=a+.048+1.294*q
 }
}
