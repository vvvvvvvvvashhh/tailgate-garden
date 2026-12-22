"""Small offline instrument builder. Pitch, bow pressure and attack shapes are rendered per phrase."""
from sound import *
# Editable wavetables. A bowed string, brassy pulse, a pair of beating reeds and a hand-muted saw.
W=8192
@lru_cache(maxsize=512)
def table(kind,m,bright):
 f=hz(m);t=np.arange(W,dtype=np.float64)*TAU/W
 v=np.zeros(W,dtype=np.float64)
 for i in range(1,min(87,int(17400/f)+1)):
  a=i*f
  if kind=='bow':
   gain=(.461+.671*math.sin(i*1.17+.15)**2)*i**(-.955)*(.418+1.69*math.exp(-((a-580)/390)**2)+.755*math.exp(-((a-2670)/1310)**2))
   ph=.26*math.sin(i*2.212)
  elif kind=='bellows':
   gain=(1 if i%2 else .28)*(i**-.92)*(.82+.29*math.cos(i*1.748));ph=.76*i
  elif kind=='pick':
   gain=math.sin(i*.56)*i**(-.876)*(1.16+.35*math.cos(i*.397));ph=.057*i
  elif kind=='horn':
   gain=(i**(-.857))*(.618+1.361*math.exp(-((a-997)/556)**2)+.18*math.exp(-((a-2650)/717)**2));ph=.206*i+.09*sin(i*2.822)
  elif kind=='growl':
   gain=(.77+.43*math.cos(.737*i))*i**(-.737)*(1.36+1.27*math.exp(-((a-341)/119)**2));ph=i*.112
  else:
   gain=i**-1.03*(1 if i%2 else .37);ph=0
  cutoff=max(f*1.73,bright)
  v+=gain/(1.+(a/cutoff)**3)*np.sin(t*i+ph)
 v=unit(v);return np.append(v,v[0]).astype(F)
def read(buf,ph):
 d=ph*(W/TAU);ip=np.floor(d).astype(np.int32);k=(d-ip).astype(F);ip=ip&(W-1)
 return buf[ip]+(buf[ip+1]-buf[ip])*k

def bowed(m,length,short,seed):
 base=hz(m);t=tsec(length+(.112 if short else .287));r=np.random.default_rng(seed)
 # Four layered takes, with independent intermittent vibrato. Staccato bows start harder.
 l=np.zeros_like(t);rr=l.copy();n=3 if short else 6
 for j in range(n):
  p=j/(n-1);at0=r.uniform(-.004,.018)
  f=base*2**(((p-.5)*23.15+r.uniform(-2,2))/1200)
  motion=.00173*sin(t*r.uniform(3,7)+r.uniform(0,6))+.00548*sin(t*r.uniform(29.6,36.1)+j*2.41)*ramp(t/.34)
  ph=phase(f*(1+motion-(.014+.012*j%2)*exp(-t/.031)),j*1.688)
  sig=read(table('bow',m,4833 if short else 4331),ph)
  env0=ramp((t-at0)/(.025 if short else .116))*ramp((t[-1]-t)/(.133 if short else .301))
  sig*=env0*(1.+.063*sin(14.37*t+j*4.167))
  l+=sig*(1.31-p);rr+=sig*(.31+p)
 y=np.stack([l,rr])/math.sqrt(n)
 hiss=wide(t,1257,8566,seed+3)*(.037+.121*exp(-t/.098))*gate(t,.018,.13)
 y+=hiss
 if short:y*=.91*exp(-t/max(.127,length*1.18))+.117
 else:y*=.634+.303*ramp(t/length)
 return y*.73

def wind(m,length,kind,seed):
 f=hz(m)
 big=kind in ('horn','bari','swell','growl');reed=kind in ('reed','organ')
 tail=.337 if kind in ('swell','growl') else .14
 t=tsec(length+tail);r=np.random.default_rng(seed)
 y=np.zeros((2,len(t)),dtype=F)
 n=2 if reed else 4 if big else 3
 tint='bellows' if reed else 'growl' if kind=='growl' else 'horn'
 att=.033 if kind in ('trumpet','reed') else .168 if kind=='swell' else .087 if big else .046
 breath=ramp(t/min(length*.58,att))*ramp((t[-1]-t)/(tail*1.11))
 breath*=.654+.353*exp(-np.abs(t-att)*4.4) if kind not in ('swell','growl') else (.49+.511*ramp(t/(length*.672)))
 for j in range(n):
  stereo=j/(n-1);offset=r.uniform(.011,.043)
  micro=r.uniform(-.005,.005)+.00377*sin(t*(29.+r.uniform(.0,4.1))+j*.348)*ramp(t/.162)
  micro-=offset*exp(-t/.045)
  if kind=='growl':micro+=.107*exp(-t/.237)-.087*ramp((t-length*.56)/(.21+length*.49))
  if kind=='bari':micro-=.057*exp(-t/.084)
  ph=phase(f*(1+micro),.78*j)
  bright=5759 if kind=='trumpet' else 2557 if reed else 2933 if kind=='growl' else 3713
  a=read(table(tint,m,bright),ph);b=read(table(tint,m,526 if big else 1335),ph)
  signal=(a-b)*breath**2+b
  if reed:signal+=.25*sin(ph*2.006)+.108*sin(ph*.5)
  size=signal*ramp((t-.004*j)/.017)*(.724+.346*stereo)
  y[0]+=size*(1.231-.63*stereo);y[1]+=size*(.601+.63*stereo)
 y/=n*.781
 y+=wide(t,361,6821,seed+53)*(.033+.113*exp(-t/.045))
 if big:y=np.tanh(y*.876)*1.129
 return y*breath*.701

def strings(m,length,kind,seed):
 f=hz(m);palm=kind=='mute';drive=kind in ('rock','mute')
 tail=.118 if palm else .49 if drive else .26
 t=tsec(length+tail);g=np.random.default_rng(seed);N=2 if drive else 1
 l=np.zeros((2,len(t)),dtype=F)
 for j in range(N):
  ph=phase(f*((.998 if j==0 else 1.0037)+.015*exp(-t/.032)+.0024*sin(t*29+j)*ramp(t/.3)),.54*j)
  att=read(table('pick',m,5860),ph)
  base=read(table('pick',m,780 if palm else 1671),ph)
  ring=sin(ph+sin(ph*3.007)*.491*exp(-t/.19))*.511
  x=base+(att-base)*exp(-t/(.09 if palm else .29))+ring
  x+=grain(t,1203,8507,seed+j)*(.132*exp(-t/.046)+.352*exp(-t/.007))
  if drive:
   x=np.tanh(x*(1.86+.32*exp(-t/.083)))+.107*read(table('horn',m,3713),ph)
   x=filt(x,72,4850,[(739,251,1.51),(2212,414,1.42)])
  else:x*=.683
  x*=gate(t,.0024,tail)*exp(-t/(.147 if palm else 1.627))
  l[j]+=x;l[1-j]+=x*(.273 if drive else .956)
 return l*.771

def tuned(m,length,kind,seed):
 f=hz(m)
 if kind=='bass':
  t=tsec(length+.096);p=phase(f*(1+.039*exp(-t/.025)))
  x=.903*sin(p+.418*sin(2*p)+.157*sin(p*3.111)*exp(-t/.14))+.42*sin(p*2.002)*exp(-t/.711)+.29*sin(p*3.003)*exp(-t/.294)
  x+=grain(t,604,3656,seed)*.178*exp(-t/.019)+.063*read(table('growl',m,1770),p)
  return np.tanh(x*1.281)*gate(t,.004,.101)*(.719+.281*exp(-t/.213))
 if kind=='sub':
  t=tsec(length+.224);p=phase(f*(1+.164*exp(-t/.084)))
  return (sin(p)+.199*sin(p*2)+.077*sin(p*3.003))*gate(t,.018,.243)
 if kind=='low':
  t=tsec(length+.149);p=phase(f*(1+.051*exp(-t/.023)))
  return (sin(p+.688*sin(2*p))+.41*read(table('bow',m,972),p)+.138*read(table('growl',m,2821),p))*gate(t,.021,.158)*(.43+.64*exp(-t/.269))
 if kind=='organ':
  t=tsec(length+.107)
  return (sin(TAU*f*t+.071*sin(t*34))+.514*sin(TAU*f*2.007*t)+.191*sin(TAU*f*4*t)+.17*sin(TAU*f*3.004*t))*gate(t,.027,.104)*(.84+.16*cos(21*t))
 bell=kind=='glass';wood=kind=='wood';piano=kind=='piano'
 t=tsec((1.76+length if bell else .56 if wood else length+.789))
 harmonics={'wood':[(1,.98,.276),(3.89,.494,.055),(9.21,.183,.028),(12.32,.027,.038)],
 'glass':[(1,1,1.13),(1.003,.47,.83),(2.003,.379,.612),(2.711,.102,.223),(4.174,.192,.349),(5.381,.071,.312),(8.96,.096,.113)],
 'piano':[(1,1,1.67),(2.0007,.654,.941),(3.003,.371,.604),(4.008,.184,.464),(5.016,.163,.296),(6.03,.113,.236),(7.058,.079,.192),(8.076,.061,.148),(11.16,.043,.107)]}
 y=np.zeros_like(t)
 for j,(mul,g,d) in enumerate(harmonics[kind]):
  if mul*f>16500:continue
  ph=t*TAU*mul*f
  body=sin(ph+j*.58)
  if piano:body=.691*body+.309*sin(ph*1.00183+j*.21)
  y+=g*body*exp(-t/d)
 strike=grain(t,(521 if wood else 1762),(4581 if wood else 9210),seed)
 y+=strike*exp(-t/.016)*(.158 if wood else .074)
 return y*gate(t,.00172 if wood else .0049,.126 if wood else .578)*(.842 if wood else .666)
@lru_cache(maxsize=1670)
def voice(kind,m,q,alt=0):
 seed=81+int(m)*43+int(q*11+4)+alt*197
 length=q*STEP/SR
 if kind in ('leg','spic'):x=bowed(m,length,kind=='spic',seed)
 elif kind in ('horn','bari','trumpet','swell','growl','reed'):x=wind(m,length,kind,seed)
 elif kind in ('pluck','rock','mute'):x=strings(m,length,kind,seed)
 else:x=tuned(m,length,kind,seed)
 return np.asarray(x,dtype=F)
