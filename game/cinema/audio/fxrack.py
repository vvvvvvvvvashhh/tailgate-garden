"""Foley primitives. Lengths in seconds, cue positions in 30 Hz editorial frames.
The same rock / box / roller transients use a new variation on every cue.
"""
from sound import *
from orchestra import voice
from battery import drum,drumhead
def seed(f):return 9+int((f*572.379)%1077712)
def pan_curve(t,start,end):
 return start+(end-start)*ramp(t/max(.00001,t[-1]))
def times(t,*p):
 return env(t,*p)
def tonal(t,hz,inharm):
 return sum([a*sin(t*f*TAU*hz+x)*exp(-t/d) for f,a,d,x in inharm])
def tap(freq=861,kind='steel',duration=.226,seed=13):
 t=tsec(duration)
 data={'steel':[(1,.53,.091,0),(1.707,.341,.047,.76),(2.41,.411,.184,3.7),(4.36,.208,.046,2.74),(7.156,.107,.053,1.566)],
 'china':[(1,.681,.221,0),(1.16,.34,.151,1.1),(1.796,.14,.082,3.47),(2.83,.16,.061,1.889),(3.883,.092,.193,1.678)],
 'wood':[(1,.763,.031,0),(1.865,.483,.023,.167),(3.243,.276,.019,1.455),(4.52,.219,.0263,2.73)],
 'glass':[(1,.753,.37,0),(1.004,.392,.213,1.1),(2.413,.259,.113,3.612),(3.982,.108,.196,1.89),(5.1,.046,.147,1.828)]}[kind]
 x=tonal(t,freq,data)
 x+=grain(t,464,9031,seed)*exp(-t/.012)*(.442 if kind=='steel'else .221)
 return fade(x,.00034,min(.048,duration*.22))
def waterdrop(f,s=.22,wet=.4,n=86):
 t=tsec(s);u=t/s
 p=phase(f*(1+.81*ramp(u*2.1)-.62*exp(-t/.026)))
 sig=(sin(p+.25*sin(3*p)*exp(-u*13))+.224*sin(p*2.007))*exp(-u*6.661)
 sig+=wet*grain(t,179,4265,n,[(620,218,1.89)])*exp(-u*19.2)
 return fade(sig,.00197,.011)
def spring(f=623,d=.4,amt=.31):
 t=tsec(d)
 p=phase(f*(1.+amt*cos(39.*t)*exp(-t*8.71)-.13*exp(-t/.013)))
 return (sin(p)+.32*sin(p*2.1)+.14*sin(p*3.9))*exp(-t*8.2)*gate(t,.0015,.023)
def skid(d,seed,pitch=880,wet=0):
 t=tsec(d);u=t/d
 p=phase(pitch*(.91+.162*sin(5.493*u)+.043*sin(31.741*u)+.126*ramp(t/.21))*(1.+.015*grain(t,8,75,seed)))
 x=(.49*sin(p+.613*sin(2.37*p))+.276*sin(p*1.31)+.171*sin(p*3.07))*(.867-.327*wet)
 x+=grain(t,178,2938,seed+1)*(.241+.114*sin(t*47.6))
 x+=grain(t,1420,6446,seed+2)*(.209+wet*.316)
 return x*gate(t,.063,d*.471)
def truck(d,revs,n=187,weight=1,wet=0.):
 t=tsec(d);u=t/d
 f=np.interp(u,np.linspace(0,1,len(revs)),revs)
 lfo=.016*sin(t*14.83)+.013*sin(t*4.657)+.009*grain(t,9,39,n)
 p=phase(f*(lfo+1))
 air=grain(t,62,443,n+997)
 hot=grain(t,771,2917,n+461)
 cycle=(.5+.5*cos(p+.31*sin(p*.247)))**5
 exhaust=(.421*sin(p*.5)+.628*sin(p+.557*sin(2.*p))+.347*sin(2*p+.36*sin(p*1.285))+.24*sin(p*3.495)+.113*sin(p*5.991)+.059*sin(p*8.713))
 y=np.tanh(1.07*exhaust+.477*air*(.452+cycle))*.819
 y+=hot*(.042+.253*cycle)+.091*sin(4.89*p+.168*sin(p))
 y*=weight*(.721+.321*clip((f-47)/113))*(.851+.149*sin(t*6.91)**2)
 road=wide(t,113,1073,n+413)*.109+wide(t,978,9592,n+123)*(.047+.078*wet)
 return (y+road)*gate(t,min(.117,.29*d),min(.213,.28*d))
def lowboom(length,pitch,n):
 t=tsec(length);u=t/length
 body=fall(t,pitch,pitch*2.53,.136,.333*length)+.693*fall(t,pitch*.701,pitch*1.48,.29,.451*length)
 after=grain(t,29,157,n)*(.75+.212*sin(24*t))*exp(-u*3)
 return np.tanh(.743*(body+after))*gate(t,.009,.317)
def roar(d,fs,vowel='oh',n=324,rough=.23):
 # A singing throat, with a subharmonic and breathy turbulence for the undead.
 t=tsec(d);u=t/d
 forms={'oh':[(524,121,3.91),(938,153,4.41),(2393,271,1.707)],
 'aw':[(805,146,5.311),(1246,172,4.113),(2706,214,1.886)],
 'ee':[(414,61,5.45),(2242,221,6.16),(3047,286,4.16)],
 'ah':[(725,117,6.23),(1634,162,4.13),(2691,323,2.91)],
 'grr':[(384,104,5.87),(1162,262,4.56),(1851,271,2.45),(3283,347,2.3)]}
 f=np.interp(u,np.linspace(0,1,len(fs)),fs)
 f=f*(1+.016*sin(t*39)+.013*sin(t*73)+(.014+.071*rough)*grain(t,12,81,n))
 p=phase(f)
 x=(np.maximum(0.,sin(p))**2.7-.217)+.104*sin(p*2.008)+.071*sin(3*p)+.034*sin(5*p)+.021*sin(8*p)
 x*=(.75+.262*sin(p*1.006))*(1+rough*.47*sin(.507*p))
 x+=rough*.28*grain(t,108,5216,n+11)*(.576+np.maximum(0,sin(p))**3)
 y=unit(filt(x,171,4720,forms[vowel]))
 y+=.061*grain(t,1234,6934,n+89)
 return np.tanh(y*.731)*gate(t,min(.079,d*.22),min(.199,d*.29))*(.864+.116*sin(t*12.517))
def airwash(secs,bright,n,snap=.58):
 t=tsec(secs);u=t/secs
 whoosh=wide(t,52,641,n)*.432+wide(t,331,4155,n+372)*.203*bright+wide(t,1271,12113,n+588)*.071*bright
 edge=np.exp(-np.abs(u-snap)*14.7)
 bass=sin(phase(52+147*(1-ramp(u+.027))))*.292*edge
 return (whoosh*(.177+edge*.823)*sin(np.pi*u)**1.4+bass)*gate(t,.013,.071)
def puff(f,seed=73,d=.4):
 t=tsec(d)
 x=fall(t,f,f*3.2,.025,.094)+.63*fall(t,f*1.77,f*5.94,.014,.085)
 x+=grain(t,142,3896,seed)*exp(-t/.058)*.463
 x+=grain(t,2431,9412,seed+1)*exp(-t/.012)*.287
 return np.tanh(1.251*x)*gate(t,.0012,.034)
def blast(d,n,pitch=49,metallic=False):
 t=tsec(d);u=t/d
 rumble=wide(t,42,225,n+1)*.318*exp(-u*3.06)
 power=grain(t,73,571,n)*(.393+.247*sin(t*51.79))*exp(-u*6.13)
 snip=grain(t,731,8692,n+21)*(.361*exp(-t/.034)+.107*exp(-t/.26))
 snap=grain(t,114,1954,n+17)*.62*exp(-t/.094)+.251*wide(t,817,4255,n+3)*exp(-t/.178)
 core=fall(t,pitch,pitch*3.78,.043,d*.189)+.687*fall(t,pitch*.669,pitch*2.73,.19,d*.291)
 if metallic:snap+=(sin(663*t*TAU)+.69*sin(1426*t*TAU))*.279*exp(-t/.154)
 return np.tanh((core+rumble+power+snap+snip)*1.18)*gate(t,.00169,min(.249,d*.25))
def spray(d,n=8,body=1.,sharp=1.,attack=.023):
 t=tsec(d);u=t/d
 bubbles=grain(t,411,2186,n)*.147*sharp
 flow=wide(t,71,785,n+47)*body*.284+wide(t,632,5833,n+63)*.183*sharp+wide(t,3542,13245,n+764)*.076*sharp
 noise=.734+.177*sin(t*18.021)*sin(13.963*t)+.136*grain(t,4,29,n+597)
 return (flow*noise+bubbles)*ramp(t/attack)*ramp((1-u)/.629)
def twinkle(d,base=634,seed=33):
 t=tsec(d);u=t/d
 w=base*(.77+.375*ramp(u/.982)+.017*sin(t*32.89))
 p=phase(w)
 x=sin(p+.82*sin(p*3.017)*u)+.343*sin(p*2.012)+.17*sin(p*4.311)
 return x*(.684+.327*sin(t*31.04))*gate(t,d*.429,d*.266)
class FX:
 def __init__(self):
  self.close=Bus(.728,.009,65);self.far=Bus(1.93,.027,27)
  self.shot=Bus(1.374,.018,992);self.bed=Bus(.91,.014,87)
  self.c=self.close.cue;self.f=self.far.cue;self.s=self.shot.cue;self.b=self.bed.cue
 def take(self,name):
  out=[]
  for key,b,db in [('dry',self.close,.904),('world',self.far,.86),('transient',self.shot,.941),('atmos',self.bed,.877)]:
   x=b.render()*db;stats(name+' '+key,x);out.append(x)
  y=leveler(sum(out),.621,2.56,attack=.006,release=.138)
  y=filter2(y,31,14397,[(142,61,.84),(2916,1264,.868)])
  stats(name,y);freeze(name,y)
  return y
 def air(self,f,d=.52,a=.77,p=0,q=.51,bright=1.):
  t=tsec(d)
  self.s(f-d*17.4,airwash(d,bright,seed(f)),a,pan_curve(t,p,q),.154)
 def tone(self,f,key,a=.19,p=0,voice0='glass',q=2.,wet=.31):
  self.f(f,voice(voice0,key,q),a,p,wet)
 def engine(self,f,end,rpm,a=.277,p=0,q=None,wet=0):
  d=(end-f)/30;x=truck(d,rpm,seed(f),wet=wet)
  self.b(f,x,a,p if q is None else pan_curve(tsec(d),p,q),.11)
 def chatter(self,f,d,notes,a=.315,p=.171,vowel='aw',soft=.197,wet=.31):
  self.c(f,roar(d,notes,vowel,seed(f),soft),a,p,wet)
 def smack(self,f,amt=.637,pan=0,w=.21,pitch=97):
  self.c(f,puff(pitch,seed(f)),amt,pan,w)
  self.c(f+.3,tap(392,'wood',.165,seed(f)+1),amt*.426,pan,.14)
 def debris(self,f,n=9,t=.866,amt=.29,kind='steel',width=.683,base=691,pan=0,offset=.03):
  r=np.random.default_rng(seed(f))
  for i in range(n):
   age=t*r.random()**1.321
   pitch=base*r.uniform(.667,2.29)
   sound=tap(pitch,kind,.184+r.random()*.22,seed(f+i))
   self.c(f+(age+offset)*30,sound,amt*r.uniform(.317,.916)*(1.-age/t)**.549,pan+r.uniform(-width,width),.316)
 def crack(self,f,a=.798,p=0,d=1.817,m=False,pitch=48):
  self.s(f,blast(d,seed(f),pitch,m),a,p,.217)
  self.f(f+.6,lowboom(d*1.15,pitch*.913,seed(f+2)),.576*a,.147*p,.351)
  self.f(f+2.16,blast(d*.584,seed(f+3),pitch*1.77),.343*a,-.46*p,.294)
  self.air(f,d=.318,a=.382*a,p=p*.51,q=p,bright=.391)
 def gliss(self,f,notes,a=.113,pan=0.,speed=1.673,kind='glass',send=.453):
  for i,m in enumerate(notes):
   self.tone(f+i*speed,m,a*(.937-.447*i/len(notes)),pan+.551*sin(i*2.913),kind,1.694,send)
 def seedshot(self,f,pan=0,g=.824,n=0):
  d=.381;t=tsec(d)
  p=phase((827+n*66)*(.413+1.136*exp(-t/.078)+.063*sin(49*t)**2))
  zap=sin(p+1.2*sin(2.09*p))*exp(-t/.068)*.448
  zap+=sin(p*.296+.36*sin(p*3.2))*exp(-t/.169)*.546
  self.s(f,gate(t,.0021,.041)*zap,.613*g,pan,.194)
  self.c(f,puff(126+n*14,seed(f)),.556*g,pan,.094)
  self.c(f-.532,tap(548,'wood',.22,seed(f+1)),.38*g,pan,.183)
  self.c(f+.677,spring((132+n*6)*2.73,.33,.329),.146*g,-pan,.117)
  self.s(f+.491,tap(1572,'glass',.21,seed(f+3)),.147*g,pan,.257)
  self.air(f+2.3,.291,.523*g,pan*.43,pan)
 def skip(self,f,d=.443,p=.721,q=-.82,pitch=1051,a=.671):
  t=tsec(d);u=t/d
  k=ramp((u-.273)/.536)
  z=phase(pitch*(1.16-.66*k+.024*sin(t*37.7)))
  x=(sin(z)+.235*sin(z*2.08)+.234*grain(t,861,4917,seed(f)))*(.271+.729*exp(-((u-.5)/.17)**2))
  self.s(f-15*d,x*gate(t,d*.43,d*.41),.429*a,pan_curve(t,p,q),.224)
  self.air(f,d,a,p,q)
 def spray(self,f,d,a=.563,p=0,body=1.,sharp=1.,attack=.023,s=.223):
  self.s(f,spray(d,seed(f),body,sharp,attack),a,p,s)
 def drops(self,f,n,span,a=.11,p=0,base=1181):
  r=np.random.default_rng(seed(f))
  for i in range(n):
   off=r.random()
   self.c(f+off*span,waterdrop(base*r.uniform(.48,2.23),.189,.173,seed(f+i)),a*(1.-off*.691),p+r.uniform(-.68,.68),.197)
