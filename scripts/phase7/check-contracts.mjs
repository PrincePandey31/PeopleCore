import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const spec=JSON.parse(read('docs/api/openapi.json'));
const collection=JSON.parse(read('docs/api/PeopleCore.postman_collection.json'));
const found=new Set();
for(const name of ['security','workforce','payroll','dashboard','ai']){
 const src=read(`apps/backend/src/${name}.ts`);
 for(const [,method,route] of src.matchAll(/\br\.(get|post|put|delete|patch)\(["']([^"']+)["']/g)){
  const path='/v1'+route.replace(/:(\w+)/g,'{$1}');
  const operation=spec.paths[path]?.[method];assert.ok(operation,`${method} ${path} missing from OpenAPI`);
  assert.ok(collection.item.some(i=>i.name===`${method.toUpperCase()} ${path}`),`Postman missing ${method} ${path}`);
  found.add(`${method} ${path}`);
 }
}
for(const [path,methods] of Object.entries(spec.paths))for(const method of Object.keys(methods))if(path.startsWith('/v1/'))assert.ok(found.has(`${method} ${path}`),`stale route ${method} ${path}`);
console.log(`${found.size} business API methods documented in OpenAPI and Postman.`);
