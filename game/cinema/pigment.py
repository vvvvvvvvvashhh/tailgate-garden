from pathlib import Path
import numpy as np, json,struct,io
from PIL import Image
def colors(k):
 b=Path('cast/'+k+'.glb').read_bytes()
 s=struct.unpack_from('<I',b,12)[0]
 d=json.loads(b[20:20+s]);m=d['materials'][0];idx=m['pbrMetallicRoughness']['baseColorTexture']['index']
 im=d['images'][d['textures'][idx]['source']]
 view=d['bufferViews'][im['bufferView']]
 off=28+s+view.get('byteOffset',0)
 tex=np.asarray(Image.open(io.BytesIO(b[off:off+view['byteLength']])).convert('RGB'))
 uv=np.fromfile('temp/'+k+'-uv.bin',dtype='<f4').reshape(-1,2)
 p=np.floor((uv%1)*[tex.shape[1],tex.shape[0]]).astype(int)
 p[:,0]%=tex.shape[1];p[:,1]%=tex.shape[0]
 return tex[p[:,1],p[:,0]].astype(float)
