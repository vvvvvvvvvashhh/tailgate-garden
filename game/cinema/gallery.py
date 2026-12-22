"""Pick chapter stills from the actual 60 fps plates and publish their frame references."""
from finish import OUT,source,CUES,sheet,run,probe,typed
from pathlib import Path
import shutil,sys,json
PICKS=[
 ('dew',106,'第一滴露水'),('swarm',84,'身后有动静'),('crash',42,'街道大扫除'),
 ('strawberry',95,'果酱工厂'),('chase',67,'收银飞车'),('surf',158,'人造海啸'),
 ('fiesta',64,'落日巡游'),('thunder',36,'雨夜决战'),('clash',80,'破浪冰墙'),
 ('draw',43,'最后一箭'),('wish',45,'雨过天晴'),('title',125,'回家')]
def export(trial=False):
 root=OUT if not trial else Path('temp/tryout')
 stills=root/'stills';stills.mkdir(parents=True,exist_ok=True)
 if trial:
  for name in ['Tailgate_Garden_Poster.jpg','The_Last_Drop_OST.m4a','放映厅.html']:
   if (OUT/name).exists():shutil.copy(OUT/name,root/name)
 shots={s['id']:s for s in sheet()}
 report=[]
 assert len(PICKS)==len(CUES)
 for idx,((k,label),(clip,frame,cn)) in enumerate(zip(CUES,PICKS),start=1):
  cur=shots[k];shot=shots[clip];when=cur['start']*2;chosen=shot['start']*2+frame
  assert frame<shot['length']*2 and when<=chosen<(shots[CUES[idx][0]]['start']*2 if idx<len(CUES) else 5000)
  jpg=f'{idx:02d}-{k}.jpg';dst=stills/jpg
  inp=source(clip)
  report.append([when,chosen,jpg,cn,label])
  if not inp.exists():
   if trial:shutil.copy(OUT/'Tailgate_Garden_Poster.jpg',dst);continue
   print('Pending',clip,flush=True);continue
  if dst.exists() and dst.stat().st_mtime>=max(inp.stat().st_mtime,Path(__file__).stat().st_mtime):continue
  run('ffmpeg','-nostdin','-hide_banner','-v','error','-y','-ss',f'{frame/60:.8f}','-i',inp,'-frames:v','1','-vf',
      'scale=out_color_matrix=bt601:in_color_matrix=bt709:out_range=full:in_range=tv:flags=lanczos+accurate_rnd,format=yuvj444p','-q:v','2',dst)
  v,=typed(probe(dst),'video');assert (v['width'],v['height'])==(1920,1080)
  print('OK',idx,jpg,dst.stat().st_size,flush=True)
 Path('build/photo-index.json').write_text(json.dumps(report,ensure_ascii=False,indent=1),encoding='utf8')
 if not trial:
  print(sum((stills/a[2]).exists() for a in report),'stills')
  if (root/'放映厅.html').exists():
   html=(root/'放映厅.html').read_text(encoding='utf8')
   for t,f,jpg,name,label in report:assert f'[{t},' in html and jpg in html and name in html,(t,jpg,name)
if __name__=='__main__':export('trial' in sys.argv[1:])
