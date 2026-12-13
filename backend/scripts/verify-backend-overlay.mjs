import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(import.meta.dirname,'..');
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[resolve(dir,e.name)]);}
// Route handlers stay in the Next.js app (frontend/); their logic lives in backend/src.
const routes=walk(resolve(root,'../frontend/src/app/api/v1')).filter(p=>p.endsWith('route.ts'));
const sql=walk(resolve(root,'supabase/migrations')).map(p=>readFileSync(p,'utf8')).join('\n');
let methods=0;
for(const file of routes){const source=readFileSync(file,'utf8');
 for(const match of source.matchAll(/export \{ (\w+) as (GET|POST|PUT|PATCH|DELETE) \} from '([^']+)'/g)){
  const target=match[3].startsWith('@backend/')?resolve(root,'src',match[3].slice(9)+'.ts'):resolve(dirname(file),match[3]+'.ts');assert.ok(existsSync(target),target);
  assert.match(readFileSync(target,'utf8'),new RegExp('export const '+match[1]+'\\b'));methods++;
 }}
const names=new Set();
for(const file of walk(resolve(root,'src/server')).filter(p=>p.endsWith('.ts'))){
 for(const match of readFileSync(file,'utf8').matchAll(/['"](care_[a-z_]+)['"]/g))names.add(match[1]);
}
for(const name of names)assert.match(sql,new RegExp('create function public\\.'+name+'\\('),name);
const schema=readFileSync(resolve(root,'supabase/migrations/001_schema.sql'),'utf8');
const tables=[...schema.matchAll(/create table (public\.[a-z_]+|app\.[a-z_]+) \(/g)].map(m=>m[1]);
for(const table of tables){assert.ok(schema.includes('alter table '+table+' enable row level security;'),table);
 assert.ok(schema.includes('alter table '+table+' force row level security;'),table);}
console.log(`${routes.length} route files, ${methods} methods, ${names.size} RPC names, ${tables.length} table RLS declarations: PASS (static only)`);
