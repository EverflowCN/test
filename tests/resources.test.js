import test from 'node:test';import assert from 'node:assert/strict';import {parseManifest} from '../src/resources/manifest.js';import {readFileSync} from 'node:fs';
const demo=readFileSync(new URL('../content/example-resource.json',import.meta.url),'utf8');
test('valid manifest and duplicate protection',()=>{const rows=parseManifest(demo);assert.equal(rows.length,1);assert.throws(()=>parseManifest(demo,rows));assert.throws(()=>parseManifest('{"schemaVersion":2}'));assert.throws(()=>parseManifest('{"schemaVersion":1,"resources":[null]}'))});
