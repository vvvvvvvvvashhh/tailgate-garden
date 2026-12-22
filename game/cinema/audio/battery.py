"""Drum heads, rattles and metal transients."""
from sound import *
def drumhead(t,f,spread,decay,amount,phase0=0):
 p=TAU*f*(t+spread*.062*(1.-exp(-t/.062)))
 y=sin(p+phase0)*exp(-t/decay)
 for k,r in enumerate([1.588,2.14,2.298,2.664,2.917,3.106,3.64,4.148,5.421,6.67,7.34,8.012]):
  y+=amount*(1+.441*cos(k*4.001))/r*sin(p*r+2.817*k+phase0)*exp(-t*r/(1.187*decay))
 return y
@lru_cache(maxsize=150)
def drum(name,alt=0):
 seed=9971+alt*139
 if name in ('kick','punch'):
  big=name=='punch';t=tsec(.74 if big else .481)
  f=48 if big else 57
  x=fall(t,f,154,.042,.19 if big else .142)+.313*fall(t,97.,399,.021,.077)
  x+=.28*grain(t,1125,5317,seed)*exp(-t/.009)+.121*grain(t,913,2246,seed+1)*exp(-t/.031)
  x=np.tanh(1.341*x)*gate(t,.0015,.105)
 elif name in ('snare','ghost'):
  t=tsec(.47)
  x=.651*drumhead(t,184+2*alt,.146,.112,.717)+.195*fall(t,366+5*alt,492,.019,.067)
  x+=grain(t,863,9661,seed,[(3222,722,1.41)])*(.389*exp(-t/.063)+.196*exp(-t/.118))
  x+=.198*grain(t,554,2361,seed+1)*exp(-t/.128)
  x+=.316*grain(t,2136,4116,seed+17)*exp(-t/.021)
  x=np.tanh(x*1.291)*gate(t,.00086,.091)
  if name=='ghost':x=filt(x*exp(-t/.106),96,4269)
 elif name in ('stomp','taiko','tom','tom2','tom3'):
  f={'stomp':54,'taiko':78,'tom':96,'tom2':128,'tom3':161}[name]*(1+.0113*alt)
  t=tsec((1.68 if f<90 else 1.068));dc=29.7/(f+11)
  x=drumhead(t,f,.239,dc,.78)+.37*drumhead(t,f*1.012,.296,dc*1.17,.79,.68)
  x+=grain(t,138,2474,seed)*(.253*exp(-t/.049)+.132*exp(-t/.139))
  x+=.116*grain(t,811,6115,seed+1)*exp(-t/.013)
  x=np.tanh(x*1.221)*gate(t,.0015,.213)
 elif name in ('closed','open','hat','splash','crash','ride','wash'):
  d={'closed':.032,'hat':.061,'open':.156,'splash':.314,'crash':.607,'ride':.399,'wash':.912}[name]
  t=tsec(d*5+.017);crash=d>.25
  x=np.zeros_like(t)
  r=np.random.default_rng(seed)
  for k in range(19):
   f=r.uniform(1966 if crash else 4517,14113)
   x+=sin(TAU*f*t+1.906*sin(t*(TAU*(f*.849+13.833))))*r.uniform(.076,.218)
  x+=grain(t,2707 if crash else 5691,13860,seed+3)*.84
  x+=.416*grain(t,1231 if crash else 7401,6474 if crash else 15221,seed+17)
  x*=exp(-t/d)*gate(t,.0013 if not crash else .012,.067)*(.818+.163*cos(t*17))
  if name=='ride':
   x+=fall(t,3130,3155,.024,.521)*.398+.134*fall(t,920,910,.112,.331)
  x=filt(x,1387 if crash else 4476,15000)*.41
 elif name=='clap':
  t=tsec(.481);x=np.zeros_like(t)
  for j,on in enumerate([0,.006,.012,.021,.026,.032,.044,.057]):
   u=np.maximum(0,t-on)
   x+=ramp(u/.0013)*exp(-u/.023)*grain(t,435,4783,seed*5+j,[(936,253,1.71)])*.356
  x=filt(x,396,7646)
 elif name=='shake':
  t=tsec(.119)
  x=grain(t,5213,13841,seed+2)*gate(t,.031,.062)*(.27+.219*cos(t*107)**4)
 elif name in ('tik','clave','rim','cowbell'):
  t=tsec(.327)
  f={'tik':1220,'clave':763,'rim':414,'cowbell':541}[name]*(1.+.008*alt)
  x=(.51*fall(t,f,f*1.244,.013,.052)+.419*fall(t,1.718*f,1.844*f,.013,.061)+.219*fall(t,3.193*f,3.26*f,.005,.032))
  x+=.311*grain(t,997,4891,seed)*exp(-t/.028)
  if name=='cowbell':x+=.29*sin(t*TAU*837)*exp(-t/.166)
  x=np.tanh(x*1.173)*gate(t,.00039,.013)
 elif name=='tamb':
  t=tsec(.263);x=grain(t,3200,13000,seed)*.371*gate(t,.003,.05)*exp(-t/.104)
  for f in (4757,5991,6819,7413,9087):
   x+=.22*sin(t*TAU*f+2.648*sin(85*t+f))*exp(-t/.071)
 else:raise KeyError(name)
 return np.asarray(fade(x,.000528,.017),dtype=F)
