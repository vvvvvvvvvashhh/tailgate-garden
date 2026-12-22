// Each melody is a written phrase. Numbers are semitones above the indicated
// tonic, the columns before them are sixteenth-note positions within a bar.
// All timing is resolved on a fixed sample grid independent of the render loop.
export const records=[
 ['门廊滑步','碎拍铜管',122,'#f6853d'],
 ['摘一篮风','木吉他摇摆',114,'#8fbe52'],
 ['收银台夜班','霓虹迪斯科',128,'#e65b97'],
 ['浪尖汽水','海岛钢鼓',104,'#22bdb5'],
 ['谢幕再来一遍','马戏风琴',138,'#e35032'],
 ['灯下追影','午夜电钢',112,'#8a7fda'],
 ['引擎超频','追击摇滚',154,'#ef4a29'],
 ['车库开张','午后放克',96,'#efbb37']
];
// No external dependencies. The browser runs this function in a small worker.
export function renderTrack(z,bpm){
 const sr=24000,step=15/bpm,N=Math.round(512*step*sr);
 const out=[new Float32Array(N),new Float32Array(N)],[L,R]=out;
 const tau=2*Math.PI,si=Math.sin,exp=Math.exp,abs=Math.abs;
 let state=89613+z*1381;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const songs=[
  // D major, a little blue third against the brass answer
  [62,'horn','clav',.155,'0M 0M 7x 7x 9m 2m 5M 7x','4m 9m 2m 7x 4m 9m 5M 7x',[
   '0:4:2 3:7 5:9 6:7:2 10:4 12:2 14:4','0:7:3 4:4 6:2 8:0:3 13:2 15:4',
   '0:5:2 3:9 5:7 7:5 9:2:3 14:-1','0:2:3 4:5 6:2 9:7:4 15:7',
   '0:9 2:12 3:14:2 6:12 8:9 10:7:2 14:4','0:5:2 3:4 4:2:4 10:0 12:2 14:5',
   '0:9:2 3:7 6:5 9:4 11:2 14:0','0:-1:3 5:2:2 8:7:3 14:2 15:3'
  ],['0:11:4 6:7 8:4:4 13:7','0:9:3 6:4 8:0:3 13:2 15:4','0:5 3:9 6:12:2 9:9:3 14:5','0:7:4 7:5 10:2:3']],
  // G, picked strings, offbeat chops and a three-note fiddle turn
  [55,'pick','reed',.185,'0M 5M 0M 7x 0M 5M 7x 0M','9m 4m 5M 0M 9m 2m 5M 7x',[
   '0:7:2 2:9 4:12:2 7:11 8:9:2 10:7 12:4 14:7','0:5:3 4:9:2 7:12 8:9 10:7 12:5:2',
   '0:4 2:7 4:12:2 6:14 8:16:3 12:14 14:12','0:11:3 4:9 7:7 8:2:5 14:2',
   '0:4:3 4:7 6:9 8:12 10:9 12:7:3','0:5 2:9 4:12:2 6:16 8:17:3 12:16 14:12',
   '0:14:3 4:11 6:9 8:7:2 10:9 12:11:2','0:12:6 8:7 10:4 12:0:2 15:2'
  ],['0:12:3 4:9 6:7 9:12:4','0:11:4 6:7 8:4:5','0:5:3 4:9 6:12 8:17:4 13:16','0:14:2 2:12 5:11 8:7:5']],
  [60,'synth','clav',0,'0m 0m 8M 10x 0m 3M 5m 7x','8M 10x 7m 0m 8M 10x 5m 7x',[
   '2:0 4:7 6:10:2 9:12:2 12:10 14:7','0:3:3 4:0 7:3 9:7:3 14:10',
   '0:12:3 4:15 6:12 9:8 11:7 14:3','2:5:2 5:7 8:10:4 14:5',
   '0:7 2:10:2 5:7 6:10 9:12:3 13:10','0:15:4 6:10 9:7:3 14:3',
   '0:5:2 3:8 6:12:3 11:8 14:5','0:7:2 3:11 5:14:3 9:11 12:7:2 15:-1'
  ],['2:8:4 8:7:2 12:3:3','2:10:3 6:5 8:2 11:5:4','2:7:3 6:10 8:14:3 14:10','0:12:6 8:7 10:3 12:0:3']],
  [65,'pan','flute',.074,'0M 7x 9m 5M 0M 2m 7x 0M','5M 4m 2m 0M 9m 2m 5M 7x',[
   '0:0:2 3:4 6:7:3 10:9 12:7 14:4','0:2:3 5:-1 7:2 10:5:2 14:7',
   '0:4:4 6:0 9:-3:2 12:0 14:4','0:5 2:9 6:5:2 9:4 12:0:3',
   '0:7:3 4:9 6:12:3 10:9 12:7 14:4','0:5:2 3:4 6:2:4 12:0',
   '0:-1 3:2 6:5:2 9:4 11:2 14:7','0:0:5 8:7 11:4 14:2'
  ],['0:9:4 6:5 10:0:3','2:7:4 8:4:3 12:2 14:0','0:5:3 6:9 9:12:4','0:7:3 6:4 9:0:5']],
  [57,'organ','horn',.076,'0m 0m 7x 7x 0m 5m 7x 0m','3M 10x 10x 3M 5m 0m 2d 7x',[
   '0:12:2 3:11 4:12:2 7:7 8:3:2 12:0:2','0:3 2:7 4:12:2 8:15 10:14 12:12:3',
   '0:11:3 4:14 6:11 8:7:2 12:8 14:7','0:5 2:4 4:5 6:8 8:11:3 12:7',
   '0:12 2:11 4:12 6:15 8:19:4 14:15','0:17:3 4:12:2 8:8:2 12:5',
   '0:7 2:11 4:14:2 8:8 10:7 12:5 14:2','0:3:2 4:0:2 8:12:4'
  ],['0:15:2 4:10 6:7 8:3:4','0:5:3 4:10 8:14:3 14:12','0:10:2 4:5 8:2 10:5 12:10','0:15:5 8:10:3 12:7']],
  [64,'glass','rhodes',.095,'0m 0m 8M 10M 0m 3M 5m 7x','8M 10M 7m 0m 5m 3M 8M 7x',[
   '0:7:5 7:10 10:14:4','2:12:3 6:7:3 11:3:4',
   '0:0:6 9:3 12:7:3','2:5:4 8:2:3 13:-2',
   '0:0:5 7:3 10:7:4','2:10:3 6:7 9:3:4',
   '0:5:6 8:8:2 11:7 14:5','0:2:5 7:-1 10:2:3 14:7'
  ],['0:12:6 8:8:4','0:10:5 6:5 10:2:4','0:7:4 7:5 10:2:3','0:3:6 9:7:2 13:10']],
  [62,'drive','synth',0,'0m 0m 8M 10M 0m 3M 5m 7x','5m 8M 0m 10M 5m 8M 7x 7x',[
   '0:0 2:0 3:3 6:0 8:7:2 12:5 14:3','0:0 2:0 4:3 7:7 8:10:2 12:7',
   '0:8:3 4:12 6:8 8:7 11:3 14:0','0:2:2 3:5 6:10:2 9:12 12:10:2',
   '0:12 2:12 3:15 6:12 8:19:3 14:15','0:14:2 3:10 6:7 9:3:2 12:7',
   '0:5:3 4:8:2 8:12 10:8 12:5','0:7:2 3:11 6:14 8:11 10:7 12:2 14:-1'
  ],['0:12:5 6:8 9:5:4','0:15:5 6:12 9:8:4','0:7:6 8:3:5','0:5:4 6:2 8:-2:4']],
  [60,'rhodes','pan',.18,'0M 9m 2m 7x 4m 9m 2m 7x','5M 5m 4m 9m 2m 7x 0M 7x',[
   '0:4:3 4:7 6:9 10:11 12:7:2','0:4 3:7 6:0:6','0:2:3 4:5 6:9 10:12:4','0:11:3 6:7 10:5:3 14:2',
   '0:4 3:7 6:11:4 12:14','0:12:5 8:9:2 11:4 14:0','0:2:3 4:5 8:9:3 13:12','0:11:3 6:5 9:2:4'
  ],['0:5:3 6:9 8:12:4','0:8:4 6:5 10:0:3','0:4:4 6:7 8:11:5','0:9:3 6:4 9:0:4']]
 ];
 const [tonic,lead,alt,swing,A,B,mel,bridge]=songs[z];
 const bank=new Map();
 function voice(type,key=0){
  const ref=type+key;if(bank.has(ref))return bank.get(ref);
  const hz=440*2**((key-69)/12);
  const f=tau*hz/sr;
  const dur=({kick:.41,snare:.29,tom:.39,rim:.19,hat:.097,open:.44,splash:1.9,shaker:.14,clave:.14,clap:.33,bass:.68})[type]||1.25;
  const a=new Float32Array(Math.round(dur*sr));
  let noise=0,low=0,prev=0,mem=0,p=0,phi=0;
  const levels={rhodes:.67,glass:.58,clav:.52,organ:.39,pan:.53,pick:.69,drive:.49,synth:.4,flute:.43,reed:.38,horn:.43};
  const rise=({horn:95,flute:72,reed:86,organ:310,synth:178,glass:260})[type]||660;
  for(let i=0;i<a.length;i++){
   const t=i/sr,n=rand()*2-1;
   low+=.24*(n-low);noise=n-prev;prev=n;mem+=.42*(low-mem);
   p+=f*(1+.0036*si(33*t)*Math.min(t*7,1));phi+=f*1.004;
   let y=0;
   switch(type){
    case 'kick':y=.91*si(tau*(47*t+2.02*(1-exp(-89*t))+.41*(1-exp(-509*t))))*exp(-14.6*t)+noise*.24*exp(-1230*t);break;
    case 'snare':y=.54*si(tau*(177*t+.784*(1-exp(-88*t))))*exp(-29*t)+(.39*noise+.83*(n-low))*exp(-20*t)+.21*si(2060*t)*exp(-46*t);break;
    case 'tom':y=(si(tau*(hz*t+.62*(1-exp(-93*t))))+.23*si(p*1.52))*exp(-12*t)+n*.29*exp(-92*t);break;
    case 'clap':{let r=t<.028?t%.009:t-.028;y=(low-mem+.24*(n-low))*(t<.028?3.4:2.7)*exp(-(t<.028?240:21)*r);break}
    case 'rim':y=(.84*si(t*2984)+.38*si(t*5347)+.25*si(t*8361)+noise*.28)*exp(-54*t);break;
    case 'hat':case 'open':case 'splash':
     y=(noise*.47+.21*si(35264*t+3.1*si(5167*t))+.13*si(26721*t+3.4*si(1398*t)))*exp(-(type==='hat'?74:type==='open'?14:3.7)*t);break;
    case 'shaker':y=noise*.77*exp(-44*abs(t-.018));break;
    case 'clave':y=(si(6552*t)+.53*si(11514*t)+.31*n)*exp(-69*t);break;
    case 'bass':{const b=p+.18*(1-exp(-87*t));y=(si(b)+.47*si(2*b+.03)*exp(-4*t)+.25*si(3*b+.4)*exp(-9*t)+.24*si(b*5)*exp(-24*t))*(1-exp(-707*t))*exp(-3.14*t)+mem*.31*exp(-278*t);break}
    case 'rhodes':y=(si(p+2.28*si(p*2.002)*exp(-13*t))+.23*si(2.995*p)*exp(-3*t)+.15*si(p*6.008)*exp(-18*t))*exp(-2.64*t);break;
    case 'glass':y=(si(p+.47*si(p*2)*exp(-5*t))+.43*si(2.006*p)*exp(-3*t)+.2*si(3.012*p)*exp(-5*t)+.17*si(5.04*p)*exp(-14*t))*exp(-2.4*t);break;
    case 'pan':y=(si(p+.57*si(1.009*p)*exp(-13*t))+.45*si(2.011*p)*exp(-3*t)+.29*si(2.972*p)*exp(-6*t)+.15*si(4.2*p)*exp(-21*t))*exp(-4.34*t)+.2*low*exp(-178*t);break;
    case 'pick':y=(si(p)+.52*si(2.004*p+.28)+.29*si(3.008*p+.21)*exp(-6*t)+.23*si(4.006*p)*exp(-8*t)+.28*si(6.09*p)*exp(-40*t))*exp(-5.2*t)+low*.47*exp(-106*t);break;
    case 'clav':y=Math.tanh((si(p+.46*si(p*3)*exp(-19*t))+.46*si(p*2)+.29*si(p*4)*exp(-21*t))*1.67)*exp(-7.76*t);break;
    case 'organ':y=(si(p)+.72*si(p*2)+.5*si(phi*3)+.19*si(p*4)+.22*si(p*6))*(1+.07*si(39*t));break;
    case 'reed':y=si(p+.067*si(p))+.47*si(3*p)+.12*si(5*p)+.23*si(phi*2);break;
    case 'flute':y=si(p)+.16*si(2*p)+.07*si(phi*3)+.106*(n-low)*exp(-31*t)+.1*mem;break;
    case 'horn':{let b=p-.63*(1-exp(-66*t)),e=.51+.49*exp(-8*t);y=si(b)+e*(.58*si(2*b)+.55*si(3*b)+.28*si(4*b)+.26*si(b*5)+.16*si(6*b))+.37*si(phi);break}
    case 'synth':y=(si(p)+.37*si(p*3)+.21*si(p*5)+.33*si(phi*2)+.64*si(phi*.994))*(.61+.39*exp(-11*t));break;
    case 'drive':y=Math.tanh((si(p)+.46*si(2*p)+.26*si(p*4)+.88*si(phi*1.5)+.23*si(p*3))*1.61)*(.57+.43*exp(-8*t));break;
   }
   if(levels[type])y*=levels[type]*(1-exp(-t*rise));
   a[i]=y*Math.min(1,(a.length-i)/195)
  }
  bank.set(ref,a);return a
 }
 function add(type,num,key,dur,amp,pan=0){
  const buf=voice(type,key),start=Math.round((num+(Math.floor(num+.00001)%4===2?swing:0))*step*sr);
  const size=Math.min(buf.length,Math.round(sr*step*dur)),fade=Math.min(size*.39,Math.floor(sr*(type==='organ'||type==='horn'?.046:.066)));
  const left=amp*Math.sqrt(1-pan),right=amp*Math.sqrt(1+pan);
  for(let j=0;j<size;j++){
   let ii=start+j;if(ii>=N)ii-=N;
   const v=buf[j]*Math.min(1,j/18,(size-j)/fade);
   L[ii]+=v*left;R[ii]+=v*right;
  }
 }
 const chords={M:[0,4,7,11],m:[0,3,7,10],x:[0,4,7,10],d:[0,3,6,9]};
 const kick=[[0,6,10],[0,8],[0,4,8,12],[0,7,10],[0,8],[0,3,7,10,15],[0,3,6,8,10,11],[0,6,9]];
 const bass=[[0,3,6,9,11,14],[0,6,8,14],[0,2,5,6,8,10,13,14],[0,3,6,10,13],[0,4,8,12],[0,3,6,9,14],[0,2,3,6,8,10,11,14],[0,5,9,12]];
 const chop=[[2,6,11,14],[4,12],[2,6,10,14],[2,6,10,14],[2,6,10,14],[0,7,12],[0,6,10],[0,6,11]];
 for(let bar=0;bar<32;bar++){
  const part=bar>>3,m=bar%8,at=bar*16,mid=part===2,fill=m===7,down=mid&&m<2;
  const block=(mid?B:A).split(' '),name=block[m],root=parseInt(name),voicing=chords[name.at(-1)];
  const base=tonic+root,ton=base-24-(base>69?12:0)+(base<59?12:0);
  const drum=(type,j,amp,pan=0,key=0)=>add(type,at+j,key,18,amp,pan);
  const isSlow=z===5||z===7;
  const breakbar=(part===2&&m<2&&z!==6)||(part===1&&m===7);
  const pick=mid?alt:(part===1&&m<4?alt:lead);
  for(let i=0;i<16;i++){
   const strong=i%4===0,weak=i%4===2;
   if(kick[z].includes(i)&&(!down||i%8===0)||!down&&i===14&&bar%2===1&&z!==2)drum('kick',i,i===0?.302:.25);
   if((i===4||i===12)&&(!breakbar||i===12)){
    drum(isSlow||z===3?'rim':'snare',i,.135+.018*rand(),.06);
    if(!down&&(z===2||z===3||part===3||z===7))drum('clap',i+.09,.12,-.19)
   }
   if(!down&&((i===15&&m%2===0)||(i===7&&z<2)))drum('snare',i,.036,.14);
   if(!breakbar&&(i%2===0||(!down&&(z===5||z===6||z===0&&m%2===1||z===2&&part>=2)))){
    drum((i===14&&bar%2===1||z===2&&weak)?'open':'hat',i,weak?.075:strong?.036:.023,-.37)
   }
   if((z===3||z===1||z===7||part===1)&&i%2===1)drum('shaker',i,.048+(i===13?.032:0),.48);
   if(z===3&&[3,6,11,14].includes(i))drum('tom',i,.089,.41,i===11?50:57);
   if(z===1&&i%4===2||z===4&&i%8===6)drum('clave',i,.051,.47);
   if(!m&&!i)drum('splash',0,.078,-.32);
   if(fill&&i>=11&&!isSlow){
    drum(i===11||i===12?'snare':'tom',i,.126,(i-13)*.18,59-3*(i-11));
   }
   if(bass[z].includes(i)){
    const octave=(z===2&&weak)||(z===0&&i===11)||(i===6&&z===1);
    let bn=ton+(octave?12:i===8&&z!==6&&z!==2?7:i===14&&m%2===1?-2:0);
    if(i===14&&fill)bn=tonic-25;
    add('bass',at+i,bn,(z===2||z===6?1.63:z===7||z===4?3.5:2.42),.198,0)
   }
   if(chop[z].includes(i)&&(!breakbar||i<5)){
    const chordTone=mid?'rhodes':['clav','pick','clav','organ','organ','rhodes','drive','rhodes'][z];
    const anchor=base>=64?base-12:base,wide=isSlow||down;
    for(let a=0;a<4;a++){
     if(z===6&&a!==0&&a!==2||a===0&&z===2)continue;
     const note=anchor+voicing[a]+(a===0&&m%2?12:0);
     add(chordTone,at+i+.036*a,note,wide?5.9:z===1?2.91:z===6?3.2:1.26, (wide?.064:z===6?.091:.083)*(1-.08*a),[-.48,.27,-.21,.54][a]);
    }
   }
   if((part===1||part===3||z===1||z===5)&&i%2===0){
    let k=[0,2,1,2,3,2,1,2][i/2],note=base+voicing[k]+(base<59?12:0);
    add(z===1?'pick':z===5?'glass':'rhodes',at+i+.08,note,2.53,z===5?.038:.043,.44);
   }
  }
  const phrase=mid?bridge[m%4]:mel[m];
  for(const elem of phrase.split(' ')){
   let [sub,note,length=1]=elem.split(':').map(Number);
   if(part===1&&m===7&&sub>=9)continue;
   let key=tonic+note+(mid&&m>=4&&z===6?12:0);
   let dur=length*(pick==='horn'||pick==='organ'?.86:1.01)+(['glass','rhodes','pan','pick'].includes(pick)?.75:.19);
   let vol=(.173+rand()*.022)*(z===1||z===3?.93:1);
   add(pick,at+sub,key,dur,vol,-.035);
   if(part===3&&(sub%4===0||length>2))add(alt,at+sub+.045,key+(z===1?12:-12),dur,.093,.29);
   if((mid||z===3||z===5)&&length>1)add(pick,at+sub+3,key,dur,.044,.65);
   if(part===1&&length>2)add(lead,at+sub+2,key-12,.91,.084,-.47)
  }
 }
 // Cross-channel reflections wrap around with the music, including the release
 // from the last chord. A single normalization coefficient serves both channels.
 let peak=.001,ss=0;
 for(let i=0;i<N;i++){
  const l=L[i],r=R[i];
  const a=(i+Math.round(sr*.026))%N,b=(i+Math.round(sr*.043))%N,c=(i+Math.round(sr*.087))%N;
  L[a]+=.089*r;R[b]+=.092*l;L[c]+=.053*l;R[c]+=.056*r;
 }
 // Small stereo live room, four short diffuse taps and a low-passed return.
 for(const [len,amt] of [[.076,.084],[.119,.064],[.183,.047],[.259,.035]]){
   let ul=0,ur=0;
   for(let i=0;i<N;i++){
    ul+=.65*(L[i]-ul);ur+=.65*(R[i]-ur);
    L[(i+Math.round(sr*len))%N]+=ur*amt;R[(i+Math.round(sr*len*1.113))%N]+=ul*amt;
   }
 }
 for(const ch of out){
  let dc=0;
  for(let i=N-5000;i<N;i++)dc+=(ch[i]-dc)*.002;
  for(let i=0;i<N;i++){dc+=(ch[i]-dc)*.002;ch[i]=Math.tanh((ch[i]-dc)*1.68);peak=Math.max(peak,abs(ch[i]));ss+=ch[i]**2}
 }
 const scale=Math.min(.89/peak,.177/Math.sqrt(ss/(2*N)));
 for(let i=0;i<N;i++){L[i]*=scale;R[i]*=scale}
 for(const ch of out){const gap=ch[N-1]-ch[0];for(let i=0;i<81;i++)ch[i]+=gap*.5*(1+Math.cos(Math.PI*i/81))}
 return out
}
