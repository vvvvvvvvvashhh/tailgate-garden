// Prevent an edit to a GLB or a surface from being masked by an older compact copy.
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, existsSync, writeFileSync} from 'node:fs';
const manifest='compact/inputs.sha256';
function fingerprint(){
 const hash=createHash('sha256');
 for(const dir of ['models','surfaces','compact']){
  const list=readdirSync(dir).filter(n=>/\.(glb|jpg|hdr|webp)$/.test(n)).sort();
  for(const n of list){
   const file=dir+'/'+n;
   hash.update(file+'\0').update(createHash('sha256').update(readFileSync(file)).digest());
  }
 }
 return hash.digest('hex');
}
export const cacheMatches=()=>existsSync('compact/pack.json') && existsSync(manifest) &&
 readFileSync(manifest,'utf8').trim()===fingerprint();
export function refresh(){writeFileSync(manifest,fingerprint()+'\n')}
