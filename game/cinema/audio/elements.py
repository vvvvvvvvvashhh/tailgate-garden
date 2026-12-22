"""Moving rain, thunder, charged metal, ice fracture and bloom."""
from fxrack import *
def thunder(x,f,size=1.,pan=-.29):
 # An electric crack, then three distinct arrivals at different simulated distances.
 n=seed(f)
 x.s(f,blast(.611,n,73),.411*size,pan,.313)
 x.s(f+.36,puff(174,n),.353*size,pan,.267)
 x.c(f+.74,puff(227,n+1),.231*size,pan+.166,.313)
 for j,(delay,pitch,g)in enumerate([(2.69,56,.578),(7.21,42,.546),(11.7,29,.387),(23.34,39,.234)]):
  x.f(f+delay,lowboom(1.821+.429*j,pitch,n+j),g*size,pan*cos(j*3.241),.514)
 t=tsec(2.677)
 tail=wide(t,27,483,n+76)*(.467+.271*sin(t*16.03)+.137*cos(t*31.87))
 tail*=env(t,0,0,.088,.84,.186,.41,.331,1.,.651,.21,.925,.63,1.61,.363,2.65,0)
 x.f(f+3,tail,.279*size,pan*.34,.43)
def rainfall(x):
 n=716
 profile=[(1398,.016),(1404,.167),(1444,.151),(1467,.077),(1499,.062),(1511,.134),(1554,.094),(1647,.116),(1670,.072),(1728,.064),(1816,.104),(1852,.117),(1883,.049),(1897,.029),(1975,.022),(2013,.049),(2061,.051),(2101,.035),(2176,.001)]
 # Short overlapping windows avoid building a single huge FFT for the weather.
 for j in range(9):
  f=1396+j*88;g=seed(f)
  t=tsec(3.34)
  lvl=env(t,*[( (v-f)/30,a) for v,a in profile])
  lvl*=gate(t,.361,.369)
  noise=wide(t,431,10442,g)*.427+wide(t,89,1202,g+40)*.329+wide(t,3854,12719,g+201)*.307
  x.b(f,noise*lvl,1,0,.068)
 r=np.random.default_rng(n)
 # Short impacts on the truck roof and drops on glass.
 for i in range(1123):
  f=r.uniform(1399,2146);q=np.interp(f,*zip(*profile))
  t=tsec(.047);pitch=r.uniform(1388,4919)
  sig=(.72*fall(t,pitch,pitch*.69,.0052,.0064)+.49*rand(len(t),n+i)*exp(-t/.00527))
  x.b(f,sig*gate(t,.00035,.006),q*r.uniform(.086,.751),r.uniform(-1.,1.),.09)
 for i in range(65):
  f=r.uniform(1400,1871);x.b(f,waterdrop(r.uniform(341,1935),.102,.42,n+i),r.uniform(.017,.052),r.uniform(-.941,.942),.217)
def aperture(x,f,d,dir=.39,amp=1.):
 n=seed(f);t=tsec(d);u=t/d
 torque=ramp((u-.053)/.74)
 tach=phase(96+487*torque)
 relay=sin(tach*2.37+.2*sin(tach*2.1))*exp(-u*3)*.281
 motor=sin(tach)*.43+sin(2.*tach+.68*sin(tach))*.277+sin(tach*3.03)*.16
 motor+=grain(t,317,2264,n)*(.136+.156*sin(tach*.173))
 x.c(f,(motor+relay)*gate(t,.063,.122),.317*amp,pan_curve(t,dir,dir*.251),.217)
 x.s(f+.91,twinkle(d,614,n),.118*amp,-dir*.541,.416)
 x.c(f,tap(159,'steel',.373,n),.475*amp,dir,.12)
 x.c(f+.753,puff(165,n+367,.317),.37*amp,dir,.278)
 for j in range(17):
  a=f+1.38+27.*d*(j/17)**.648
  p=dir+.234*sin(j*2.721)
  x.c(a,tap(425+61*j,'steel',.1,n+j+1),amp*(.18-.005*j),p,.16)
  x.c(a+.18,tap(259+21*j,'wood',.071,n+29+j),.111*amp,p,.071)
 x.c(f+30*d-.531,tap(139,'steel',.394,n+19),.47*amp,dir*.53,.186)
 x.smack(f+30*d,.37*amp,dir*.53,.197,126)
def pump(x,f,d,p):
 t=tsec(d);n=seed(f)
 # Valve stop, subsonic compression, pressurised outflow and the metallic whine at the nozzle.
 x.c(f-.64,tap(137,'steel',.286,n),.49,p,.214)
 x.s(f,blast(.681,n+5,71),.772,p,.238)
 x.f(f+.834,lowboom(1.441,49,n+437),.576,p,.283)
 x.c(f+.034,waterdrop(121,.416,1.17,n),.491,p,.179)
 x.spray(f+.131,d,.729,p*.79,1.44,.933,.052)
 x.drops(f+3,29,d*26,.069,p*.529,1137)
 phase0=phase(375-213*ramp(t/.834)+193*exp(-t/.084))
 whine=(sin(phase0+.861*sin(phase0*1.372))+.407*sin(phase0*3.71))*gate(t,.041,.636)
 x.s(f+.789,whine,.163,pan_curve(t,p*.88,.071),.269)
def brittle(x,f,d=1.2,amp=.41,pan=0):
 r=np.random.default_rng(seed(f))
 for i in range(19):
  g=f+(r.random()**1.264)*30*d
  t=tsec(r.uniform(.077,.263));fr=r.uniform(958,4127)
  scrunch=grain(t,911,8965,seed(g))*exp(-t/r.uniform(.015,.051))
  y=sin(phase(fr*(1+r.uniform(-.331,.461)*ramp(t/.076))))*exp(-t/.054)
  snap=fall(t,178,991,.014,.044)*.671
  x.c(g,(scrunch+.76*y+snap)*gate(t,.000914,.034),amp*r.uniform(.21,.76),pan+r.uniform(-.717,.717),.247)
def flurry(x,f,cue):
 # A cascade of differently pitched brittle shards, never a shared one-shot.
 x.debris(f,24,.624,cue*.145,'glass',.921,1446)
 x.debris(f+.82,29,1.166,cue*.128,'china',.839,761)
 brittle(x,f,.686,cue*.261)
 for i,m in enumerate([76,86,88,90,93]):
  x.tone(f+i*.779,m,cue*.087,.51*sin(i*2.816),wet=.482)
def trail(x,f,d,amt=.78):
 t=tsec(d);u=t/d;n=seed(f)
 shift=.513+.64*ramp(u/.24)+.31*ramp((u-.61)/.36)
 lead=phase(359.7*shift*(1.+.054*sin(t*17.67)+.018*sin(t*49)))
 ring=sin(lead+.44*sin(lead*3.001))+.421*sin(lead*2.01)+.28*sin(lead*3.012)
 wind=wide(t,484,5463,n)*.376+wide(t,92,383,n+1)*.391
 level=gate(t,.151,.179)*amt
 x.s(f,(ring*.176+wind*.44)*level,1.,.481*sin(12.17*t),.287)
 x.b(f,(.13*sin(phase(72.77*shift))+.129*sin(phase(145.25*shift)))*level,1.,0,.212)
 for i in range(13):
  when=f+2.66+i*(d*30-6)/13
  x.c(when,tap(905+422*sin(i*1.69),'glass',.144,n+i),.044*amt,.628*cos(i*1.81),.231)
