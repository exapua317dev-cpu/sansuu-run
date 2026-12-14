import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const files=['index.html','style.css','game.mjs','engine.mjs','cast.mjs','update.js','sound.mjs','online.mjs'];
const hash=createHash('sha256');
const source=files.map(file=>{
 const path=new URL('../dist/'+file, import.meta.url);
 const text=readFileSync(path,'utf8').replace(/\?v=[\w-]+/g,'?v=VERSION');
 hash.update(text);
 return {path,text};
});
const version=hash.digest('hex').slice(0,10);
for(const {path,text} of source){
 if(text.includes('?v=VERSION'))writeFileSync(path,text.replaceAll('?v=VERSION','?v='+version));
}
console.log(version);
