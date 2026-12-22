"""THE LAST DROP. A two-note pick-up, a rising major sixth and a soft landing.
Bar/step numbers are zero based. 50 bars at 144 bpm. Cues are locked to the camera cuts in timeline.js.
"""
from sound import *
from orchestra import voice
from battery import drum
from functools import partial
randm=np.random.default_rng(313)
start=time.perf_counter()
rhythm=Bus(.83,.011,19);back=Bus(1.48,.021,108)
lead=Bus(1.593,.026,91);stage=Bus(2.29,.036,822)
# panning and dB per instrument relative to a voiced bass string
chairs={
 'glass':(.23,.27,.384),'piano':(-.21,.33,.283),'wood':(-.21,.35,.235),'pluck':(-.47,.153,.117),'horn':(-.03,.346,.303),
 'trumpet':(.141,.266,.275),'bari':(-.28,.343,.221),'reed':(.144,.197,.191),'growl':(.046,.432,.241),'swell':(-.18,.371,.39),
 'organ':(-.21,.12,.16),'bass':(-.018,.348,.026),'sub':(0,.244,.016),'low':(-.06,.221,.05),'spic':(-.37,.257,.204),
 'leg':(.29,.153,.247),'rock':(.22,.188,.114),'mute':(.111,.196,.098)
}
def note(b,x,key,d,k,a=1,pan=None,s=None,dst=back,slip=0):
 if a<=0:return
 p,amp,wet=chairs[k];pos=round(b*BAR+x*STEP+sec(slip))
 if k in ('horn','trumpet','swell','leg','bari','growl'):pos-=sec(.024 if k not in ('leg','swell') else .039)
 if k not in ('sub','bass'):pos+=int(randm.uniform(-152,167))
 sig=voice(k,key,d)
 dst.add(pos,sig,a*amp,p if pan is None else pan,wet if s is None else s)
def line(b,k,desc,a=1,shift=0,pan=None,dst=lead,s=None):
 for cell in desc.split():
  x,m,d,*rest=[float(q)for q in cell.split('/')]
  note(b,x,int(m+shift),d,k,a*(rest[0] if rest else 1),pan,s,dst)
def harp(b,m,scale,keys,v=.5,k='piano',span=2.,dst=stage):
 for i,j in enumerate(keys):
  note(b,i*span,m+scale[j%len(scale)]+12*(j//len(scale)),6,k,v*(.9+.1*cos(i*2.11)),mixpan(i),dst=dst)
def mixpan(i):return -.319+.47*sin(i*1.745)
def hit(b,x,k,a=1,p=None,s=None,slip=0):
 default={'kick':(.47,0,.06),'snare':(.335,.033,.196),'hat':(.147,.39,.121),'closed':(.139,.312,.113),'shake':(.161,-.43,.04),'clap':(.246,-.17,.223),'open':(.134,.361,.157),'ride':(.266,-.416,.266),'punch':(.578,0,.171),'crash':(.269,.39,.294),'splash':(.249,.44,.279),'ghost':(.136,.039,.107),'stomp':(.411,.038,.276),'taiko':(.38,-.37,.322),'tom':(.279,.459,.24),'tom2':(.288,.013,.238),'tom3':(.26,-.341,.267),'tamb':(.161,-.229,.215),'rim':(.259,-.218,.14),'clave':(.171,-.369,.263),'cowbell':(.133,.49,.268),'tik':(.133,.27,.257)}
 vol,pan,wet=default[k]
 if k not in ('punch','kick','stomp'):slip+=randm.uniform(-.007,.0077)
 pos=round(b*BAR+x*STEP+slip*SR);alt=int(randm.integers(3))
 rhythm.add(pos,drum(k,alt),a*vol,pan if p is None else p,wet if s is None else s)
def roll(b,k,steps,a=1,pan=None):
 for j,q in enumerate(steps):
  hit(b,q,k,a*(.946+.054*cos(5*j)),p=pan)
def fill(b,x=12,a=1):
 for j,k in enumerate(('snare','ghost','tom3','tom2','tom','taiko')):
  hit(b,x+j*(16-x)/6,k,a*(.57+.073*j))
def pop(b,a=1,swing=.162,style=0):
 for j in range(8):
  hit(b,2*j+(swing if j%2 else 0),'open' if j==7 or j==3 and b%2==0 else 'closed',a*(.59+.34*(j%2)))
 for j in range(16):
  if j%4!=0:hit(b,j+(.08 if j%2 else 0),'shake',a*(.449-.114*(j%2)))
 roll(b,'kick',([0,3,6.08,10,14],[0,5.96,8,11,14],[0,4,8,12])[style],a)
 for j in (4,12):
  hit(b,j,'snare',.971*a,slip=.008)
  hit(b,j,'clap',.701*a,slip=.006)
 if style!=2:roll(b,'ghost',[7.15,13.6,15.25],a*.686)
def heavy(b,a=1,small=False):
 ps=([0,3,6,10,12,14] if b%2==0 else [0,4,6,7.5,10,14.5])
 roll(b,'kick',ps,.78*a)
 for x in [0,6,10]:
  hit(b,x,'punch' if x==0 else 'stomp',a*(1 if x<1 else .68))
  hit(b,x,'taiko',a*.812,slip=.014)
 hit(b,8,'snare',1.14*a);hit(b,8,'clap',a*.693)
 for j in range(4):hit(b,j*4,'ride' if j%2==0 else 'open',a*.58)
 if not small:
  roll(b,'tamb',[2,6,11,14],a*.83)
  for x in (5.127,9.09,12.98,15.06):hit(b,x,'ghost',.73*a)
  hit(b,12,'tom',.67*a)
def beds(b,tones,k='leg',d=16,a=1,x=0,dst=stage):
 for j,m in enumerate(tones):
  note(b,x,m,d,k,a*(.946+.08*cos(j*2)),.47*cos(j*2.24+.46),dst=dst)
def chord(b,x,tones,d=1.44,k='pluck',a=1,p=-.361):
 for j,m in enumerate(tones):note(b,x,m,d,k,a,p,slip=.0071*j)
def riff(b,m,k='bass',a=1,groove=0):
 cells=([(0,0,2.35),(3,12,.933),(5,7,.783),(6.12,10,1.847),(9,12,.82),(10.1,0,3.1),(14,7,.87),(15,9,.82)],
  [(0,0,3.39),(4,7,.804),(5.98,12,1.511),(8,0,2.241),(11,7,.846),(12,0,1.32),(14,12,.77),(15,7,.8)],
  [(0,0,1.42),(2,12,1.282),(4,0,1.539),(6,12,.878),(7,10,.848),(8,0,1.425),(10,12,1.42),(12,7,1.41),(14,12,1.17)])[groove]
 for i,(x,d,q)in enumerate(cells):note(b,x,m+d,q,k,a*(1 if i==0 else .9))
def belltag(b,k='glass',a=1,dst=lead,shift=0):
 line(b,k,'0/66/3 3/69/1.5/.76 5/71/4 9.6/69/2.2/.91 12/64/2/.63 14/66/2/.83',a,shift,dst=dst)
def winds(b,notes,a=1,base='trumpet',double=True):
 line(b,base,notes,a)
 if double:line(b,'horn',notes,.873*a,-12,-.27)
def rising(b,d,amount,seed=19):
 t=tsec(d*STEP/SR);rising=wide(t,340,9285,seed)
 rising*=env(t,0,0,t[-1]*.66,.213,t[-1]-.031,1.,t[-1],0)*.133
 stage.add(at(b)-len(t),rising,amount,.0,.433)
# 0—2 · morning dew. D6/9, then the turn of a key.
beds(0,[50,57,61,64],d=27,a=.461)
harp(0,50,[0,7,14,16,21,26],[0,1,2,3],.381,span=3.9)
line(0,'glass','3.75/78/5/.73 8.65/81/4/.624 12/83/7 19/81/4/.54 22/76/5/.556 25/78/5/.77',.811)
line(1,'pluck','1.89/62/2 4.02/66/1.7 6.24/69/2 9/74/3',.697,dst=back)
line(1,'piano','11.81/55/4 12.33/62/4 12.76/71/4 13.14/78/4',.45)
hit(1,12,'rim',.54)
beds(2,[45,52,59,61],d=13,a=.497)
line(2,'wood','0/73/2 3/76/2 6/69/1 9/61/2 11/64/2 12/69/1 14/73/1',.798)
line(2,'bass','0/33/5.5 6/40/2 8/45/2 11/36/2 14/37/1.77',.726,dst=back)
roll(2,'hat',[2,4,6,8,10,12,14],.681)
hit(2,8,'kick',.891);fill(2,12,.696)
rising(3,9,.811)
# 3—9 · open-road hook, first heard in the game's porch song.
street=[
 (38,[57,62,66,71],'0/66/2 3/69/1.31 5/71/1 6/69/2 10/66/1.23 12/64/1.2 14/66/1.73'),
 (38,[54,57,60,64],'0/69/3 4/66/1.56 6/64/1.23 8/62/3 13/64/.91 15/66/.86'),
 (43,[55,59,62,65],'0/67/1.94 3/71/1 5/69/1.26 7/67/1.41 9/64/2.63 14/61/1.27'),
 (43,[53,59,62,69],'0/64/2 4/67/1.54 6/64/1 9/69/3 15/69/.931'),
 (35,[54,59,62,66],'0/71/3 4/69/1.74 6/66/1.72 9/62/2 12/64/1.41 14/66/1'),
 (40,[55,59,62,66],'0/67/1.8 3/71/1.7 5/74/2.1 9/71/1.38 11/69/1.26 14/67/1.23')]
for j,(m,tri,desc)in enumerate(street):
 b=3+j;pop(b,1 if j<3 else .961,.097,j%2)
 riff(b,m,groove=j%2)
 for u in [2.121,6.088,11,14.086]:
  chord(b,u,tri,1.13,'pluck',.46)
 if j in (0,1):
  line(b,'pluck',desc,.997,0,.273)
  line(b,'wood',desc,.67,12,.262)
 elif j in (2,3):winds(b,desc,.834,'reed');roll(b,'cowbell',[0,3,8,11,14],.731)
 else:
  winds(b,desc,.892)
  for x in [0,6,12]:chord(b,x,[m+12,m+19],2.32,'rock',.451,.438)
 if j in (0,2,4):hit(b,0,'splash',.741)
 if j==3:fill(b,12,.741)
hit(9,0,'kick',.891);hit(9,0,'snare',.86)
chord(9,0,[55,61,64,69],2.7,'horn',.704,.21)
note(9,0,33,3,'bass')
line(9,'wood','2/69/1.25 4/73/1 5.93/76/.73 7.5/78/1.29',.588)
hit(9,9,'tik',.396);rising(10,5,.791)
print('Opening',round(time.perf_counter()-start,1),flush=True)
# 10—14 · steel brush. Unison answers on successive steering and strike cuts.
for j,(m,tri)in enumerate([(38,[50,53,57]),(34,[50,53,58]),(36,[48,52,55]),(33,[49,52,57]),(38,[50,53,57])]):
 b=10+j;heavy(b,.951)
 for x,d in [(0,4.81),(6,2.11),(10,3.361),(14,1.62)]:
  note(b,x,m,d,'bass',1.119)
  note(b,x,m,d,'rock',.947,-.434)
  note(b,x+.063,m+7,d,'rock',.669,.451)
 note(b,0,m-12 if m>=38 else m,6,'sub',.507)
 for x in (2,4,8,12,15):
  note(b,x,m+12,1.284,'mute',.881)
 beds(b,tri,'leg',14,.572)
 for x in (2,6,10,14):
  chord(b,x,[tri[0]+12,tri[1]+12],1.34,'spic',.511,-.531)
 if j in (0,3):
  hit(b,0,'crash',.844)
  note(b,0,m,6.91,'growl',1.17,.07,dst=lead)
  note(b,0,m+7,6.91,'growl',.68,-.311,dst=lead)
 if j in (1,2,4):
  song=['0/65/2 3/69/1.91 6/70/4 12/65/2 14/62/2','0/64/3 4/67/2 6/69/4 10/67/1.51 12/64/2.74','0/69/3 3/65/2 6/62/7'][[1,2,4].index(j)]
  winds(b,song,.888)
 if j==4:fill(b,10,.954)
# 15—17 · two bars of brass-driven cooking, then a stop on the thrown jam.
for j,(m,tri,motif)in enumerate([(38,[53,57,62],'0/74/2 3/76/1 4/77/2 7/81/2 10/77/1.55 12/74/1 14/69/1.73'),(43,[55,58,62],'0/70/3 4/74/1 6/70/2 9/67/2 12/70/2'),(33,[52,55,61],'0/69/1.61 3/76/1.32 5/73/1.61 8/69/3 12/64/1.52 14/61/1.51')]):
 b=15+j;pop(b,.94,.156,j%2);riff(b,m,groove=1)
 line(b,'reed',motif,.876)
 line(b,'wood',motif,.67,-12)
 line(b,'bari',motif,.69,-24)
 for x in (2.1,6.1,10.1,14.1):chord(b,x,tri,1.48,'organ',.642)
 roll(b,'clave',[0,3,7,10,14],.713)
# 18—22 · scanner, four on the floor, then surf guitars.
for j,(m,tri)in enumerate([(38,[54,57,62]),(41,[53,57,60]),(36,[55,60,64]),(43,[55,59,62]),(33,[55,61,64])]):
 b=18+j;pop(b,1.037,.062,2 if j<2 else j%2);riff(b,m,groove=2 if j<2 else 1)
 for x in (2.13,6.13,10.13,14.13):
  chord(b,x,tri,1.241,'pluck',.66,.451)
  chord(b,x+1.,tri[:2],.95,'mute',.39,-.368)
 if j in (0,2):hit(b,0,'crash',.757)
 if j<2:
  desc=['0/69/1.49 3/74/2.15 6/73/1.38 8/71/1.91 12/69/1.271 14/66/1.72','0/65/3 4/69/2 6/72/1.546 9/74/2 12/72/2.37'][j]
  line(b,'organ',desc,.793)
  winds(b,desc,.812)
  line(b,'glass',desc,.292,12,.374)
 else:
  desc=['0/64/2.61 4/67/2 6/69/2 9/72/3 13/71/1.55','0/67/4 5/71/1.2 7/74/2.7 12/71/2 15/67/.892','0/69/6.71 7/67/1.7 10/64/3 14/61/1.39'][j-2]
  line(b,'rock',desc,.872,0,-.167)
  line(b,'pluck',desc,.678,12,.258)
  beds(b,tri,'leg',14,.742)
  roll(b,'tamb',[2,5,8,11,14],.88)
fill(22,11,.903);rising(23,13,.827)
print('Town',round(time.perf_counter()-start,1),flush=True)
# 23—27 · the floral band. The brass voices and the speaker cones trade the same rhythm.
parade=[
 (38,[54,57,62,66],'0/66/2 3/69/1.19 5/71/2 8/69/1.28 11/66/1 12/64/1.84 14/66/1.8'),
 (43,[55,59,62,67],'0/67/3 4/71/2 6/74/2 9/79/1.73 12/74/3.38'),
 (45,[55,61,64,69],'0/73/3 2.99/69/2 6/76/3 10/73/2.6 14/71/1.48'),
 (43,[55,59,62,65],'0/71/2 3/69/1.47 6/67/1.7 8/66/3 12/64/2.78'),
 (38,[54,57,62,66],'0/62/3.7 4/66/2.78 7/69/2 9/74/3')]
for j,(m,tri,mel)in enumerate(parade):
 b=23+j
 if j<4:pop(b,1.036,.139,0);riff(b,m,groove=1)
 else:hit(b,0,'punch');hit(b,0,'snare');note(b,0,38,11,'bass')
 winds(b,mel,.969)
 line(b,'organ',mel,.43,12,.316)
 beds(b,[tri[0]+12,tri[1]+12],'leg',14,.818)
 if j<4:
  for x in (2,6,10,14):chord(b,x,tri[:3],1.391,'horn',.726)
  roll(b,'rim',[0,3,6,10,13],.604)
 if j in (0,4):hit(b,0,'crash',.991)
 if j==3:fill(b,11,.811)
beds(27,[50,54,57,62,66],'horn',8,.797)
line(27,'glass','3/74/4 5/78/4 7/81/3 9/86/3',.45)
# 28—29 · a wet road and the clatter of a mechanical shutter. Leave the cut mostly empty.
beds(28,[38,45],'leg',30,.369)
note(28,0,26,27,'sub',.261)
for x in (0,1.39,8.05,9.14):
 hit(29,x,'stomp',.491 if x%2<1 else .286)
rising(30,11,.741,77)
print('Parade',round(time.perf_counter()-start,1),flush=True)
# 30—37 · Waterworks. Half-time rhythm, minor-mode transformation of the porch hook.
storm=[
 (38,[50,53,57,62],'0/50/6 6/53/3 10/57/5'),
 (34,[46,50,53,58],'0/58/7 8/57/2.8 11/53/4'),
 (43,[43,46,50,55],'0/55/3 3/58/2.8 6/62/5.8 13/58/2.5'),
 (33,[45,49,52,57],'0/57/7.91 10/55/4 14/52/1.64'),
 (38,[50,53,57,62],'0/65/2 3/69/1.73 5/70/3.99 10/69/2.88 13/65/2'),
 (34,[46,50,53,58],'0/62/5 5/65/3 8/70/7'),
 (31,[43,46,50,55],'0/67/3 3/70/2.71 6/74/6 12/70/3.45'),
 (33,[45,49,52,57],'0/69/5.43')]
for j,(m,tri,call)in enumerate(storm):
 b=30+j;duration=14.9 if j!=7 else 4.81
 if j<7:heavy(b,1.084,small=j in [0,1])
 else:hit(b,0,'punch');hit(b,0,'taiko',.831)
 if j in [0,2,3,5]:
  note(b,0,m,8.2,'growl',1.103,.066,dst=stage)
  note(b,0,m+7,8.2,'growl',.788,-.299,dst=stage)
  hit(b,0,'crash',.872)
 beds(b,tri,'leg',duration,.947)
 note(b,0,m-12 if m>=36 else m,duration,'sub',.676)
 note(b,0,m,duration,'low',.876)
 line(b,'swell',call,.992)
 line(b,'horn',call,1.013,7 if j<4 else -12,-.267)
 if j>=3:line(b,'trumpet',call,.805)
 if j<7:
  for l,a in enumerate([0,0,1,0,2,0,3,2]):
   x=l*2
   note(b,x,tri[a]+12,1.702,'spic',.992 if l%2==0 else .726,-.333)
   note(b,x,m if l%2==0 else m+7,1.69,'mute',.94,.273)
   if j>1 and l%2==0:
    note(b,x,m+7,2.976,'rock',.63,-.221)
   if j>3:
    hit(b,x+1,'snare' if j==6 and l>4 else 'ghost',.53)
    note(b,x+1,tri[(a+2)%4]+12,.974,'spic',.621,.631)
 if j==6:fill(b,8,.92)
# 37.74—41 · pass the last drop between the two plants, let the thunder clear.
line(37,'piano','12/50/8 13/57/8 14/62/8',.527)
line(38,'glass','0/77/5 3/81/3 5/82/6 10/81/4 12/76/3 14/77/4',.851)
beds(38,[50,57,65,69],'leg',16,.544)
for j,(m,tri)in enumerate([(34,[46,53,58,62]),(36,[48,55,60,64]),(33,[45,52,57,61])]):
 b=39+j
 beds(b,tri,'leg',15.94,1.067)
 beds(b,[p+12 for p in tri[1:]],'swell',15.76,.659)
 note(b,0,m,15.1,'sub',.633)
 line(b,'horn',['0/62/4 4/65/4 8/70/8','0/72/10 10/76/4 14/74/2','0/73/11.86'][j],.975)
 if j<2:
  for i in range(8):
   note(b,i*2,tri[i%4]+12,1.682,'spic',.677+i*.071,-.44+i*.128)
   hit(b,i*2,'taiko' if i%3==0 else 'tom',.482+i*.049)
   hit(b,i*2+1,'ghost',.5+i*.04)
  hit(b,[8,0][j],'punch',.973)
 if j==1:rising(41,20,1.12,39)
 if j==2:
  hit(b,0,'stomp',.827)
  note(b,0,45,9.42,'growl',.871)
  for i in range(20):hit(b,i*.617,'snare',.187+i*.032,.16*sin(i*.67))
rising(41.86,10,1.,86)
print('Deluge',round(time.perf_counter()-start,1),flush=True)
# 42—49 · the transformation resolves the third from minor to major.
hit(41,15.2,'punch',1.181);hit(41,15.2,'crash',1.097)
beds(42,[38,45,54,57,62,66,69],'leg',22,1.061)
beds(42,[38,50,57,62,66],'horn',12,.824)
note(42,0,26,19,'sub',.775)
line(42,'swell','0/66/3 3/69/2 5/71/5 10/69/6 16/74/6',1.13)
for i in [0,3,6,10,12,14]:hit(42,i,'taiko',.9-i*.024)
line(42,'glass','6/78/3 8/81/4 12/83/3 16/86/8',.663)
hit(43,0,'splash',.636);note(43,0,38,8,'bass',.671)
# 43 + 8/16: the skater looks up. Her comic answer takes the place of the bass.
line(43,'piano','8/55/5 10/62/5 12/66/4 14/71/4',.387)
line(43,'wood','11/59/1.27 13/62/1.63 15/64/1',.543)
belltag(44,'glass',.818,shift=12)
line(44,'reed','0/59/1.81 3/62/1 5/67/1.77 9/66/1.4 12/62/2',.489)
beds(44,[55,59,62,66],'leg',17,.49)
for b,m,tr in [(45,38,[54,57,62]),(46,43,[55,59,62])]:
 pop(b,.679,.146,1);riff(b,m,a=.681,groove=1)
 for x in [2,6,10,14]:chord(b,x,tr,1.421,'pluck',.577)
 beds(b,tr,'leg',15,.711)
line(45,'horn','4/66/3 7/69/1.62 9/71/2 12/69/3 16/67/3 19/71/2 22/74/4',.925)
line(45,'pluck','4/66/3 7/69/1.62 9/71/2 12/69/3 16/67/3 19/71/2 22/74/4',.693,12,.28)
beds(47,[45,52,55,61],'leg',13,.593)
line(47,'glass','0/78/4 3/81/4 5/83/4 9/81/4',.739)
line(47,'piano','0/57/4 2/64/4 4/67/4 6/73/4 10/76/4',.548)
rising(47.96,7,.739,741)
fill(47,12,.73)
hit(48,0,'punch',1.073);hit(48,0,'crash',.91)
beds(48,[38,45,50,54,57,62],'leg',23,.978)
beds(48,[50,54,57,62],'horn',11,.816)
winds(48,'0/66/3 3/69/1.36 5/71/3.7 10/69/3 14/74/7',.921)
line(48,'bass','0/38/4.87 6/45/3 10/33/3.18 14/38/8',1.,dst=back)
roll(48,'taiko',[0,3,6,10,12,13,14],.778);hit(48,14,'snare',.921);hit(48,14,'punch',1.06)
hit(48,14,'splash',.924)
beds(48,[54,57,62,66,69],'swell',8,.818,14)
line(49,'glass','1/78/4 3/81/3 5/86/6',.626)
print('Coda',round(time.perf_counter()-start,1),flush=True)
def assemble():
 stems=[]
 for name,bus,volume in [('drums',rhythm,1.),('band',back,.86),('melody',lead,1.04),('pit',stage,.929)]:
  x=bus.render()*volume
  if name=='melody':x+=echo(x,.3125,.115,2)
  stats(name,x);freeze(name,x);stems.append(x)
 return stems
def balance(stems):
 rhythm,back,lead,stage=stems
 bed=(back+stage)
 bed=filter2(bed,31,15110,[(229,101,.801),(2913,759,.876)])
 lead=filter2(lead,71,14521,[(1670,827,.871),(4417,966,.887)])
 mix=leveler(bed+.941*lead+rhythm,.763,2.3,attack=.016,release=.253)
 # Cut to the brake lights and empty the arrangement again when the ice breaks.
 tt=axis(DURATION)
 mix*=env(tt,0,0,.343,.768,5,.889,46.31,1.,46.77,.314,47.99,.714,49.87,.976,61.52,1.,62.213,.469,62.9,1.,68.87,1.,69.684,.171,69.93,1.,72.28,1.,72.604,.811,75.316,.916,80,1.,82.349,1.,83.278,0)
 stats('music',mix)
 freeze('music',mix);write('score.wav',limit(mix*.788))
if __name__=='__main__':
 balance(assemble());print('Printed',round(time.perf_counter()-start,1))
