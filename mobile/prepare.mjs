import {cp,mkdir,rm,readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const mobile=dirname(fileURLToPath(import.meta.url)),root=resolve(mobile,'..'),out=resolve(mobile,'www');
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const f of await readdir(root,{withFileTypes:true})){if(f.isFile()&&/^(index\.html|manifest\.json|[\w-]+\.(js|css))$/.test(f.name))await cp(resolve(root,f.name),resolve(out,f.name));}
for(const name of ['assets','content'])await cp(resolve(root,name),resolve(out,name),{recursive:true});
// Native assets are bundled; do not register the web service worker inside WKWebView.
const app=resolve(out,'app.js');let js=await readFile(app,'utf8');js=js.replace("if ('serviceWorker' in navigator) {","if (!window.Capacitor?.isNativePlatform?.() && 'serviceWorker' in navigator) {");await writeFile(app,js);
console.log('Bundled web assets into mobile/www; review content licenses before distributing.');
