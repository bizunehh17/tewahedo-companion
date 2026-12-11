// node --test tests/language-reader.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const data=JSON.parse(fs.readFileSync('content/languages/starter-dictionary.json','utf8'));
const qine=JSON.parse(fs.readFileSync('content/languages/qine-foundations.json','utf8'));
function setup(){
 const window={};
 vm.runInNewContext(fs.readFileSync('language-reader.js','utf8'),{window,fetch:async path=>({ok:true,json:async()=>path.includes('qine')?qine:data})});
 return window.languageAnswer;
}
test('unique IDs and valid terms',()=>{
 assert.equal(new Set(data.entries.map(x=>x.id)).size,data.entries.length);
 for(const record of [...data.entries,...data.phrases]){
  assert.ok(record.terms.en);
  for(const [key,value] of Object.entries(record.terms)){
   assert.ok(data.languages.includes(key));
   assert.ok(typeof value==='string' && value.trim());
  }
 }
});
test('Amharic to German and Geʿez alias',async()=>{
 const answer=setup();
 assert.match((await answer('translate ሰላም into Deutsch')).answer,/Frieden/);
 assert.match((await answer('translate water to Geʿez')).answer,/ማይ/);
});
test('phrase punctuation and Oromo apostrophe',async()=>{
 const answer=setup();
 assert.match((await answer('translate Akkam bulte to English')).answer,/Good morning/);
 assert.match((await answer("translate ji'a to English")).answer,/moon/);
});
test('empty or unknown lookup',async()=>{
 const answer=setup();
 for(const q of ['translate ???','translate zzznotaword to German'])assert.match((await answer(q)).answer,/No exact matching/);
});
test('Qine and nonlanguage fallback',async()=>{
 const answer=setup();
 assert.match((await answer('explain wax and gold')).title,/Wax and Gold/);
 assert.equal(await answer('When is Easter?'),null);
});
