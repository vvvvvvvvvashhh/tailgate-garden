"""Offline stereo stages. Unit of editorial time is 1/30 s, one bar has 80000 samples."""
import sys,os,math,wave,time
import numpy as np
from pathlib import Path
from functools import lru_cache
SR=48000
BAR=80000; BEAT=20000; STEP=5000; DURATION=50*BAR
ROOT=Path(__file__).resolve().parent
CACHE=ROOT.parent/'temp'/'sound'
CACHE.mkdir(parents=True,exist_ok=True)
PI=math.pi; TAU=2*PI; sin=np.sin; cos=np.cos; exp=np.exp
F=np.float32
def sec(s):return round(s*SR)
def frame(f):return round(f*1600)
def at(bar,beat=0):return round(bar*BAR+beat*BEAT)
def hz(m):return 440*2**((m-69)/12)
def gain(db):return 10**(db/20)
def clip(a):return np.clip(a,0,1)
def norm(x,level=1.):return x*(level/max(float(np.max(np.abs(x))),.00001))
def rms(x):return float(np.mean(x*x))**.5
def unit(x,level=1.):return x*(level/max(rms(x),1e-7))
def ramp(x):
 u=clip(x);return u*u*(3-2*u)
@lru_cache(maxsize=160)
def axis(n):return np.arange(n,dtype=F)/SR
def tsec(s):return axis(sec(s))
def env(t,*p):
 if isinstance(p[0],(list,tuple)):p=[a for pair in p for a in pair]
 return np.interp(t,p[::2],p[1::2]).astype(F)
def ads(t,a,d,s,hold,rel):
 return env(t,0,0,a,1,a+d,s,max(hold,a+d),s,max(hold,a+d)+rel,0)
def gate(t,a=.003,b=.034):
 return ramp(t/max(a,.00001))*ramp((t[-1]-t)/max(b,.00001))
def phase(f,offset=0):
 return np.cumsum(f,dtype=np.float64)*(TAU/SR)+offset
def osc(f,offset=0):
 return sin(phase(f,offset)).astype(F)
def fall(t,lo,hi,sweep,decay):
 return sin(TAU*(lo*t+(hi-lo)*sweep*(1-exp(-t/sweep))))*exp(-t/decay)
def fade(x,fadein=.001,fadeout=.018):
 return x*gate(axis(x.shape[-1]),fadein,fadeout)
def rand(n,seed=0):
 return np.random.default_rng(seed).standard_normal(n,dtype=F)
def filt(x,lo=0,hi=24000,boosts=(),order=4):
 n=len(x);p=1<<int(n-1).bit_length()
 f=np.fft.rfftfreq(p,1/SR).astype(F);f[0]=.01
 w=(1/(1+(f/hi)**(order*2)))**.5
 if lo:w*=1/np.sqrt(1+(lo/np.maximum(f,1))**(order*2))
 for center,sigma,amp in boosts:
  w*=1.+(amp-1.)*exp(-.5*((f-center)/sigma)**2)
 return np.fft.irfft(np.fft.rfft(x,p)*w,p)[:n].astype(F)
def grain(t,lo=0,hi=20000,seed=0,boosts=(),order=4):
 return unit(filt(rand(len(t),seed),lo,hi,boosts,order))
def wide(t,lo,hi,seed,boosts=()):
 return np.stack([grain(t,lo,hi,seed,boosts),grain(t,lo,hi,seed+1121,boosts)])
def resample(x,ratio):
 return np.interp(np.arange(0,len(x),ratio),np.arange(len(x)),x).astype(F)
def freeze(name,x):
 np.save(CACHE/(name+'.npy'),np.asarray(x,dtype=F),allow_pickle=False)
def load(name):return np.load(CACHE/(name+'.npy'),allow_pickle=False)
def write(name,x,bits=16):
 x=x.T
 out=Path(name);out=out if out.is_absolute() else ROOT/out
 with wave.open(str(out),'wb')as f:
  f.setnchannels(x.shape[1]);f.setsampwidth(bits//8);f.setframerate(SR)
  if bits==16:b=np.rint(np.clip(x,-1,1)*32767).astype('<i2').tobytes()
  else:b=np.rint(np.clip(x,-1,1)*8388607).astype('<i4',order='C').view(np.uint8).reshape(-1,4)[:,:3].tobytes()
  f.writeframes(b)
def stats(name,x):
 print(name,'peak %+.2f dB / rms %+.2f / side %+.2f'%(20*np.log10(1e-9+np.abs(x).max()),20*np.log10(1e-9+rms(x)),20*np.log10(1e-9+rms(.5*(x[0]-x[1])))),flush=True)
def convolve(x,impulse):
 size=len(x);N=1<<(size+len(impulse)-1).bit_length()
 return np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(impulse,N),N)[:size]
@lru_cache(maxsize=18)
def chamber(decay,pre,seed):
 r=np.random.default_rng(seed);t=tsec(decay*1.12+.06)
 # Short asymmetrical cluster of early wall reflections, then a spectrally damped diffuse field.
 x=np.zeros(len(t),dtype=F)
 for i in range(24):
  delay=pre+.0027*i+r.uniform(.0003,.003)
  x[sec(delay)]=r.choice([-1,1])*r.uniform(.12,.51)*(.943**i)
 u=t-pre
 cloud=grain(t,201,4791,seed+6)*exp(-u*10.47/decay)+.536*grain(t,94,2060,seed+4)*exp(-u*5.79/decay)
 cloud*=ramp((u-.007)/.046)
 x=filt(x,128,9854)+cloud*(1.26/np.linalg.norm(cloud))
 return x/np.linalg.norm(x)
def ears(x,decay=1.68,pre=.022,seed=552):
 l,r=x
 return np.stack([convolve(l*.824+r*.27,chamber(decay,pre,seed)),convolve(r*.824+l*.27,chamber(decay,pre,seed+13))])
def echo(x,s=.16,fb=.33,repeat=4,cross=True):
 k=sec(s);y=np.zeros_like(x)
 for i in range(1,repeat+1):
  if k*i>=x.shape[1]:break
  v=x[::-1] if cross and i%2 else x
  y[:,i*k:]+=v[:,:-i*k]*fb**i
 return y
class Bus:
 def __init__(self,tail=1.41,pre=.018,seed=43):
  self.main=np.zeros((2,DURATION),dtype=F)
  self.echo=np.zeros_like(self.main)
  self.tail=tail;self.pre=pre;self.seed=seed
 def add(self,pos,x,amp=1.,pan=0.,send=.18):
  pos=int(pos)
  if pos>DURATION-1:return
  x=np.asarray(x,dtype=F)
  N=x.shape[-1]
  if N<=0 or pos+N<=0:return
  if np.ndim(pan):
   pan=np.clip(pan,-1,1)
   sides=np.stack([np.sqrt(1-pan),np.sqrt(1+pan)])
  else:
   pan=min(1.,max(-1.,pan))
   sides=np.array([[math.sqrt(1-pan)],[math.sqrt(1+pan)]],dtype=F)
  z=(x*amp)*sides
  l=max(0,-pos);r=min(N,DURATION-pos)
  self.main[:,pos+l:pos+r]+=z[:,l:r]
  if send:self.echo[:,pos+l:pos+r]+=z[:,l:r]*send
 def cue(self,f,x,amp=1.,pan=0.,send=.18):
  self.add(frame(f),x,amp,pan,send)
 def render(self):
  return self.main+ears(self.echo,self.tail,self.pre,self.seed)
def filter2(x,*args,**opts):return np.stack([filt(y,*args,**opts)for y in x])
def leveler(x,threshold=.48,ratio=1.8,look=.007,attack=.013,release=.193,makeup=1.):
 # One linked envelope for both ears. No gain modulation of the stereo image.
 n=x.shape[-1];hop=96;blocks=math.ceil(n/hop)
 a=np.pad(x,[(0,0),(0,blocks*hop-n)]).reshape(2,blocks,hop)
 peaks=np.max(np.abs(a),axis=(0,2));power=np.sqrt(np.mean(a*a,axis=(0,2)))
 meter=.39*peaks+.86*power
 k=round(look*SR/hop);a1=math.exp(-hop/(attack*SR));a2=math.exp(-hop/(release*SR))
 g=np.ones(blocks,dtype=F);p=1.
 for j in range(blocks):
  target=float(max(1,meter[min(blocks-1,j+k)]/threshold))**(1/ratio-1)
  p=target+(p-target)*(a1 if target<p else a2);g[j]=p
 return x*np.interp(np.arange(n,dtype=F),np.arange(blocks)*hop,g).astype(F)*makeup
def limit(x,threshold=.897):
 # Smooth look-ahead peak limiter, continuously interpolated gain.
 n=x.shape[-1];h=48;b=math.ceil(n/h)
 peak=np.abs(np.pad(x,[(0,0),(0,b*h-n)])).reshape(2,b,h).max(axis=(0,2))
 pad=np.pad(peak,(1,9))
 window=np.lib.stride_tricks.sliding_window_view(pad,11).max(1)
 targets=np.minimum(1.,threshold/(window+1.e-7));envs=np.empty(b,dtype=F);v=1.
 for j,x1 in enumerate(targets):
  v=min(x1,1.-(1.-v)*.986);envs[j]=v
 envs=np.convolve(np.pad(envs,((1,6)),mode='edge'),np.ones(8)/8,mode='valid')
 return x*np.interp(np.arange(n,dtype=F),np.arange(b)*h,envs).astype(F)
