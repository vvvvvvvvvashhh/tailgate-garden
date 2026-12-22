// Short, layered one-shots. The palette uses tuned bodies, impact noise,
// springs, string resonances, air and liquid formants. All buffers are local.
export const shots=['bow','lotus','pomegranate','iris','pumpkin','cane','lily','capsule','maple','saw'];
export function soundBuffer(ctx,id,variation=0){
 const sr=32000,pi=Math.PI,tau=pi*2;
 const duration=({wave:1.26,win:1.64,lose:1.47,boss:1.4,victory:1.76,hurt:.82,repair:.82,combo:1,engine:2,road:2,go:.94,power:.87,armor:.94,alarm:.68,blast:1.02})[id]||.62;
 let state=34544+variation*3691+id.charCodeAt(0)*493+id.length*72;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const buf=ctx.createBuffer(1,Math.ceil(duration*sr),sr);
 const data=buf.getChannelData(0);
 function layer(type,start,len,a,b,amp,k=5.4,attack=.001,mod=0){
  const at=Math.round(start*sr),n=Math.min(Math.round(len*sr),data.length-at);
  let p=0,x=0,lp=0,slow=0,v=0,v2=0;
  const rate=Math.pow(b/a,1/(n||1));
  for(let i=0;i<n;i++){
   const r=i/n,t=i/sr,s=rand()*2-1;
   p+=tau*a/sr;
   const g=Math.min(1,i/(attack*sr), (n-i)/(sr*.009));
   let h=0;
   switch(type){
    case 'pure':h=Math.sin(p);break;
    case 'pop':h=Math.sin(p+.52*Math.sin(1.011*p)*Math.exp(-22*t))+.28*Math.sin(p*1.994);break;
    case 'rubber':h=Math.sin(p+1.15*Math.sin(2*p)*Math.exp(-21*t)+mod*Math.sin(59*t));break;
    case 'metal':h=.49*Math.sin(p)+.43*Math.sin(p*1.501)+.35*Math.sin(p*2.701)+.24*Math.sin(p*4.21)+.17*Math.sin(p*5.53);break;
    case 'twang':h=Math.sin(p+.72*Math.sin(p*3.002)*Math.exp(-24*t))+.34*Math.sin(p*2.008)+.17*Math.sin(p*5.012)+.13*Math.sin(p*7.03);break;
    case 'zap':h=Math.tanh(2.46*Math.sin(p+.45*Math.sin(3*p)+mod*Math.sin(t*134)));break;
    case 'airy':case 'grit':case 'wash':{
     // Band-limited resonant noise. Tune both edges through the stroke.
     lp+=(1-Math.exp(-tau*a/sr))*(s-lp);
     slow+=(1-Math.exp(-tau*a*.18/sr))*(lp-slow);
     h=type==='airy'?(lp-slow)*1.72:type==='wash'?lp*3.6:Math.tanh((s-lp)*1.64);
     h*=1+mod*Math.sin(t*142+Math.sin(t*80));break
    }
    case 'motor':h=.4*Math.sin(2*p)+.17*Math.sin(3*p)+.11*Math.sin(5*p)+.23*Math.sin(p)+.076*Math.sin(7*p);break
   }
   data[i+at]+=h*amp*g*Math.exp(-r*k);a*=rate
  }
 }
 const click=(t=0,f=940,g=.18)=>{layer('airy',t,.034,6490,1058,g,5,.00036);layer('metal',t,.065,f,f*.751,g*.67,6,.00045)};
 const thump=(t=0,f=168,g=.34)=>{layer('pop',t,.202,f,38,g);layer('wash',t,.16,987,177,.52*g)};
 const ring=(t,f,g=.15,d=.32)=>{layer('pure',t,d,f,f,g,5,.0025);layer('pure',t,d*.47,f*2.011,f*2,g*.36,5,.001)};
 const bubble=(t,f,g=.2)=>{layer('pop',t,.089,f,f*2.31,g,4,.008);layer('pure',t+.008,.09,f*2.25,f*3.32,g*.32,4,.006)};
 function riff(notes,root,interval,amp=1){notes.forEach((k,i)=>{const f=root*2**(k/12);ring(.012+i*interval,f,.217*amp,.45);layer('twang',i*interval,.193,f*.5,f*.5,.122*amp)})}
 const whoosh=(t,d,g=.2)=>layer('airy',t,d,2700,180,g,2.9,d*.15,.24);
 const splinters=(time,count,g=.12)=>{for(let j=0;j<count;j++){const t=time+rand()**1.71*.26;layer('airy',t,.043,2200+rand()*4153,211,g*rand(),5.5);layer('rubber',t,.075,307+rand()*1011,148+rand()*124,g*.73,5.2)}};
 if(id==='engine'||id==='road'){
   if(id==='engine'){
    layer('motor',0,2,38,38,.49,0,.007);layer('motor',0,2,37.5,37.5,.21,0,.007);
    layer('wash',0,2,216,216,.19,0,.007,.22)
   }else{
    layer('airy',0,2,1200,1200,.14,0,.009);layer('wash',0,2,369,369,.31,0,.009)
   }
 }else switch(id){
  case 'bow':
   layer('twang',0,.202,331,207,.203,5,.001);
   layer('pure',0,.142,370,55,.248);layer('airy',0,.13,5200,490,.193,4.3);ring(.009,1288,.051,.137);
   whoosh(.021,.148,.125);break;
  case 'lotus':
   layer('pop',0,.095,495,147,.209,4);layer('airy',0,.063,4507,781,.14);bubble(.012,670,.066);break;
  case 'pomegranate':
   thump(0,210,.523);layer('grit',0,.136,1393,852,.193);layer('wash',.008,.305,3423,129,.46);
   splinters(.017,12,.149);break;
  case 'iris':
   layer('zap',0,.354,1516,86,.124,4.72,.001,1.6);layer('pure',0,.38,457,52,.341);layer('airy',.016,.45,6973,283,.235);
   ring(.024,1623,.088,.49);ring(.03,2489,.063,.31);click(.23,1029,.09);break;
  case 'pumpkin':
   thump(0,270,.54);layer('rubber',0,.432,138,41,.45,4,.009,1.5);
   whoosh(.04,.41,.31);splinters(.13,7,.2);click(.011,450,.27);break;
  case 'cane':
   for(let n=0;n<3;n++){const t=n*.068,f=[263,352,487][n];layer('twang',t,.099,f,f*.81,.194);layer('pop',t,.085,f*.72,52,.251);layer('airy',t,.069,3700,460,.21)}break;
  case 'lily':layer('airy',0,.188,2173,544,.273,2.55,.018,.16);layer('pure',.01,.128,821,326,.069);thump(.01,197,.076);break;
  case 'capsule':layer('rubber',0,.224,143,502,.25,4,.003,1);thump(0,201,.29);splinters(.049,9,.155);bubble(.109,563);break;
  case 'maple':whoosh(0,.21,.4);layer('twang',0,.236,355,121,.186);layer('airy',.098,.336,372,2460,.221,3,.058,.47);break;
  case 'saw':layer('zap',0,.33,646,164,.129,4.3,.002,.64);layer('airy',0,.34,5600,468,.306,4,.026,.79);click(.013,925,.203);break;
  case 'click':click(.002,643,.15);layer('pop',.002,.07,388,539,.185);break;
  case 'hover':ring(.001,739,.052,.065);break;
  case 'dial':click(.003,420,.106);layer('airy',0,.117,2628,1788,.143);ring(.059,988,.098,.149);break;
  case 'hit':thump(0,306,.182);layer('airy',0,.094,4592,675,.188);layer('rubber',.009,.068,486,211,.113);break;
  case 'weak':click(0,1152,.185);layer('pop',.001,.106,358,191,.192);ring(.012,1175,.167,.172);ring(.054,1760,.094,.219);break;
  case 'break':thump(0,204,.301);layer('airy',.005,.138,5312,712,.241);bubble(.019,253,.217);splinters(.014,6,.086);break;
  case 'chain':thump(0,246,.313);layer('metal',.003,.215,392,260,.178);splinters(.012,11);riff([0,5,9],587,.043,.66);break;
  case 'counter':layer('metal',0,.152,814,609,.138);layer('airy',.002,.098,6500,1306,.29);riff([7,12],783.99,.055,.71);break;
  case 'combo':riff([0,4,7,12],523.25,.052,.89);layer('airy',.032,.32,1040,5117,.11,4,.076);break;
  case 'ice':layer('metal',.006,.243,1352,1146,.079);ring(.02,2256,.069);layer('airy',0,.25,6312,607,.166);break;
  case 'vine':layer('rubber',0,.23,452,114,.17,3.3,.012,.8);whoosh(.001,.23,.23);click(.066,445,.15);break;
  case 'dew':bubble(.001,546,.087);ring(.066,1568,.055,.208);break;
  case 'alarm':for(let t of [0,.148]){layer('zap',t,.158,463,342,.125,2.5,.009);layer('pure',t,.149,925,684,.074,3,.009)}break;
  case 'hurt':thump(0,202,.59);layer('metal',0,.46,241,141,.263);layer('wash',0,.497,4257,112,.396);splinters(.004,15,.185);layer('zap',.085,.55,207,47,.161);break;
  case 'wave':layer('airy',0,.143,474,9048,.348,1,.078);thump(.084,222,.51);layer('wash',.084,.843,4415,103,.54,4,.061,.26);layer('pure',.087,.846,140,33,.44);layer('pop',.105,.55,177,1189,.244,4,.018);splinters(.119,15);break;
  case 'armor':click(0,818,.32);thump(.018,164,.53);layer('metal',.001,.487,712,452,.273);layer('wash',0,.439,3166,250,.372);splinters(.06,21,.177);ring(.11,1777,.116,.44);break;
  case 'boss':layer('motor',0,1.197,36,114,.53,1.8,.24);for(let t of [0,.271]){layer('zap',t,.383,217,209,.17,2.9,.02);layer('zap',t,.384,277,266,.13,2.9,.019)}thump(.502,122,.55);break;
  case 'victory':for(let t of [0,.163,.37]){thump(t,201,.52);layer('wash',t,.61,3796,112,.53);splinters(t,12,.188)}riff([0,7,12,16,19,24],293.66,.138,.88);break;
  case 'repair':click(0,905,.25);click(.107,1250,.25);ring(.168,783,.208);ring(.248,1175,.164);bubble(.09,432);break;
  case 'power':bubble(.005,426);riff([0,4,7,12],523.25,.081,.74);break;
  case 'go':layer('motor',0,.8,39,127,.368,2,.117);whoosh(.1,.56);riff([0,4,7,12],392,.076,.74);break;
  case 'win':riff([0,4,7,12,9,12,16,19],392,.118,1);layer('wash',.724,.69,4780,300,.129);break;
  case 'lose':riff([12,11,7,6,3,0],261.63,.158,.95);layer('motor',0,1.21,82,19,.47);break;
  case 'bump':thump(0,98,.155);click(.061,339,.078);click(.142,579,.046);break;
 }
 for(let i=0;i<data.length;i++)data[i]=Math.tanh(data[i]*1.14);
 return buf
}
