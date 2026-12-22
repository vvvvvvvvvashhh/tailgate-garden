"""Final dub. Keep film and record separate. A short selection of hand-timed cuts duck the pit."""
import re,subprocess
from sound import *
from fxrack import FX,seed,tap
def LRA(path):
 run=subprocess.run(['ffmpeg','-nostats','-hide_banner','-i',str(path),'-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,encoding='utf8',errors='replace')
 text=run.stderr.split('Summary:')[-1]
 result={k:float(re.search(p,text)[1]) for k,p in [('LUFS',r'\bI:\s*(-?[0-9.]+) LUFS'),('TP',r'Peak:\s*(-?[0-9.]+) dBFS'),('range',r'LRA:\s*(-?[0-9.]+) LU')]}
 print(path.name,result,flush=True);return result
def rec(x,name,target=-14.,ceiling=.783):
 trials=CACHE/'reference.wav'
 x=fade(x,.014,.12)
 k=.721/np.max(np.abs(x))
 write(trials,k*x)
 r=LRA(trials);fac=k*gain(target-r['LUFS'])
 for i in range(3):
  a=limit(x*fac,ceiling)
  write(ROOT/name,a,24)
  result=LRA(ROOT/name)
  if abs(result['LUFS']-target)<.18:break
  fac*=gain(target-result['LUFS'])
 return a
def blastwave(f,d,base,weight,on):
 # Low, pitched first return. The second source is the rattle of the truck bed.
 t=tsec(d);u=t/d
 ph=TAU*(t*base+2.974*(1-exp(-t/.062))+5.42*(1-exp(-t/.31)))
 y=sin(ph)+.357*sin(ph*2.006)+.148*sin(ph*3.008)
 y*=exp(-u*3.9)*gate(t,.021,.211)
 attack=fall(t,base*1.51,base*6.21,.021,.217)
 r=grain(t,54,161,seed(f))*gate(t,.047,.21)*exp(-u*3.6)
 on.s(f,(y+.315*attack+.491*r)*weight,1.,0,.106)
def flutter(x,f,d,g,n):
 r=np.random.default_rng(seed(f))
 for j in range(n):
  z=r.uniform(.0,1);t=tsec(r.uniform(.061,.213))
  k=r.uniform(1609,4934)
  flake=grain(t,1247,8622,seed(f+j),[(k,k*.253,2.451)])
  flake*=gate(t,len(t)*.4/SR,len(t)*.51/SR)*(.65+.344*sin(129*t+z*12.721))
  x.f(f+30*d*z,flake,g*r.uniform(.21,.67),r.uniform(-.94,.94),.24)
def ornament():
 x=FX()
 flutter(x,415,.98,.051,13)
 for f,d,b,g in [(124.7,.456,70,.151),(325,.911,44,.2),(500,1.19,43,.329),(636.33,.72,48,.334),(669,1.54,39,.427),
 (907.14,1.132,43,.336),(1132.4,1.037,47,.396),(1349,.946,53,.282),(1500,1.687,32.7,.398),(1519,1.72,36.7,.301),
 (1652.52,.69,48,.343),(1662.51,1.164,45,.396),(1737.26,1.32,42,.37),(1844.16,1.547,36.7,.456),(1976.4,1.269,49,.351),
 (2048.76,1.131,46,.493),(2097.59,2.238,36.71,.884),(2102.92,2.22,49,.521),(2399.69,1.43,36.7,.341)]:
  blastwave(f,d,b,g,x)
 # Little leaves rustle down the two sides of the truck, timed after the shock front.
 flutter(x,1197,1.332,.066,27)
 flutter(x,1850,1.027,.063,34)
 flutter(x,2078,.448,.036,19)
 flutter(x,2109,1.532,.114,96)
 flutter(x,2157,1.751,.064,34)
 flutter(x,2210,.813,.071,14)
 flutter(x,2271,1.715,.046,40)
 # A short reverse crack at the very top of the wind-up pulls the perspective inward.
 t=tsec(.372)
 s=wide(t,166,1061,3902)*.51+wide(t,846,6874,312)*.154
 x.s(2085.641,s*gate(t,.334,.017)*ramp(t/.344),.511,0,.067)
 x.f(2102,tap(152,'steel',.746,126),.231,.224,.361)
 for j in range(9):
  t=tsec(.179);r=grain(t,83,1619,179+j)*exp(-t/.069)
  x.s(2098+j*.651,r*gate(t,.0017,.028),.226*cos(j*.676),.639*cos(j*2.431),.134)
 # The bright answer to the gigantic low transient.
 x.gliss(2148,[83,81,78,74],.087,.051,4.103,send=.521)
 return x.take('detail')
def score(plain):
 y=filter2(plain,26,16650,[(61,36,1.04),(2440,661,.971)])
 return rec(y,'music.wav',-14.7)
def printmix():
 t=axis(DURATION)
 music=load('music')
 town=load('town')
 storm=load('storm')
 extra=ornament()
 score(music)
 # Preserve three dynamic troughs, including the pause before the flower opens.
 focus=env(t,0,.83,.6,.941,12,1.,15.24,.94,15.89,.679,16.619,.724,17.4,.95,19.625,.991,21.249,.863,22.332,.781,23.526,1.,
   36.823,1.,37.703,.857,38.531,1.,45.981,.931,46.531,.71,48.746,.753,50.42,.874,51.978,1.,54.927,.844,55.47,.769,56.28,.926,
   60.24,.989,61.38,.713,62.813,.781,63.313,.833,65.171,.89,66.1,.959,67.8,.841,69.633,.753,69.92,.549,70.438,.979,72.29,.997,
   72.65,.717,73.833,.757,75.227,.944,77.27,1.,83.34,1.)
 town*=env(t,0,.94,1.741,.847,3,.831,4,.996,15.433,1.,16.53,1.065,16.831,.899,19.,1.,28.131,.96,30.33,.90,32.154,1.,37.45,.978,38.355,1.,45.,1.023)
 storm*=env(t,0,1.,46.613,.911,48.432,.867,50.,1.,59.77,1.,61.526,1.082,62.204,.98,63.231,.831,66.,1.,68.38,1.06,69.421,.786,
   69.711,.319,69.907,1.128,70.44,1.032,71.294,.913,72.56,.696,73.321,.812,74.154,.758,76.31,.943,78.413,.823,80,.931,83.34,1.)
 y=.906*music*focus+(town+storm)*1.036+extra
 # Reserve the center for the engine, thumps and bass. Widen the strings and streaks a little.
 side=(y[0]-y[1])*.5
 sh=filt(side,158,17301)
 y[0]+=sh*1.104-side;y[1]-=sh*1.104-side
 y=filter2(y,26,17014,[(67,47,1.061),(223,96,.942),(2526,731,.94),(8212,3141,1.056)])
 y=leveler(y,.951,1.531,attack=.024,release=.229)
 y*=ramp((83.296-t)/.47)
 freeze('print',y)
 out=rec(y,'master.wav',-14.,.762)
 stats('master',out)
 print('Duration',out.shape[1]/SR,flush=True)
if __name__=='__main__':printmix()
