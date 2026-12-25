import {carve} from './carve.mjs';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const data={};
for(const hi of [0,1])for(const kind of ['angel','arch','devil']){
 const m=carve(kind,hi),a=m.attributes;
 const input=Buffer.concat([new Int32Array([a.position.count,m.index.count]),a.position.array,a.normal.array,Uint32Array.from(m.index.array)].map(a=>Buffer.from(a.buffer)));
 const raw=execFileSync('./bake',{input});
 if(raw.length!==a.position.count)throw Error(kind);
 data[kind+hi]=raw.toString('base64');
 console.log(kind,hi,raw.length);
}
writeFileSync('occlusion.js','export const occlusion='+JSON.stringify(data)+';\n');
