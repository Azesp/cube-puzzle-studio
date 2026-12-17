import {test} from 'node:test';import assert from 'node:assert/strict';import {encode,decode} from '../src/facelets.mjs';import {solved,apply} from '../src/cube.mjs';
test('solved encoding',()=>assert.equal(encode(solved()),[...'URFDLB'].map(f=>f.repeat(9)).join('')));
test('scramble round trip',()=>{const s=encode(apply(solved(),"R U F2 L' D B"));assert.equal(encode(decode(s)),s);});
test('reject bad counts and centres',()=>{assert.throws(()=>decode('U'.repeat(54)));const a=encode(solved()).split('');[a[4],a[13]]=[a[13],a[4]];assert.throws(()=>decode(a.join('')));});
