const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'beta.html','utf8');
const lines=html.split(/\r?\n/);
function line(prefix){const s=lines.find(x=>x.startsWith(prefix));assert(s,`Missing source: ${prefix}`);return s;}
function block(start,end){const a=lines.findIndex(x=>x.startsWith(start)),b=lines.findIndex((x,i)=>i>a&&x.startsWith(end));assert(a>=0&&b>a);return lines.slice(a,b).join('\n');}
const src=[line('const suits='),line('const DEAL_MAX='),line('function decodeDeal('),line('function fits('),line('function apply('),line('function destinations('),block('function search(start)','function nextHint('),line('function validRun4('),line('const legacyDestinations='),line('function tail4('),line('function search4(')].join('\n');
const engine=vm.runInNewContext(src+'\n({decodeDeal,apply,destinations,search,search4,validRun4})');
const encoded=html.match(/const encoded="([A-Za-z0-9+/=]+)"/);assert(encoded,'Missing race I catalog');
const raw=Buffer.from(encoded[1],'base64');
const bank=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'race2.json'),'utf8'));
const card=x=>'HDCS'.indexOf(x[1])*5+(x[0]==='A'?0:Number(x[0])-1);
function first(a){return {b:[0,0,0,0],cols:[a.slice(0,2),a.slice(2),[]],hidden:[1,2,0],stock:Array.from({length:20},(_,i)=>i).filter(c=>!a.includes(c))};}
function second(p){return {b:[0,0,0,0],cols:p.columns.map(a=>a.map(card)),hidden:[0,0,0],stock:p.stock.map(card)};}
function invariant(s){let all=[...s.stock,...s.cols.flat()];s.b.forEach((r,j)=>{assert(Number.isInteger(r)&&r>=0&&r<=5);for(let i=0;i<r;i++)all.push(j*5+i)});assert.equal(all.length,20);assert.equal(new Set(all).size,20);assert(all.every(c=>Number.isInteger(c)&&c>=0&&c<20));s.hidden.forEach((h,j)=>assert(h>=0&&(h===0||h<s.cols[j].length)));}
function replay(s,path){invariant(s);assert(Array.isArray(path)&&path.length,'Solver did not return a path');for(const m of path){assert(engine.destinations(s,m).includes(m.to),`Illegal move ${JSON.stringify(m)}`);const old=JSON.stringify(s);const next=engine.apply(s,m);assert.equal(JSON.stringify(s),old,'Input mutated');invariant(next);s=next;}assert(s.b.every(r=>r===5));assert.equal(s.stock.length+s.cols.flat().length,0);}
let failed=0,passed=0;function test(name,s,solver){const start=Date.now();try{const path=solver(s);replay(s,path);passed++;console.log(`PASS ${name}: ${path.length} moves (${Date.now()-start} ms)`);}catch(e){failed++;console.error(`FAIL ${name}: ${e.message}`);}}
for(let stage=0;stage<11;stage++){let offset=-1;for(let i=0;i<raw.length;i+=6)if(raw[i+5]===stage){offset=i;break;}assert(offset>=0);test(`I stage ${stage+1}`,first([...raw.subarray(offset,offset+5)]),engine.search);}
for(let stage=1;stage<=11;stage++){const p=bank.find(x=>x.stage===stage);assert(p);test(`II stage ${stage}, deal ${p.deal_number}`,second(p),engine.search4);}
console.log(`TOTAL ${passed} passed, ${failed} failed`);process.exitCode=failed?1:0;
