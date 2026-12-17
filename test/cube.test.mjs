import {test} from 'node:test';import assert from 'node:assert/strict';import {solved,apply,inverse,isSolved} from '../src/cube.mjs';
test('all face turns have order four and inverse',()=>{for(const f of 'URFDLB'){assert.deepEqual(apply(solved(),Array(4).fill(f).join(' ')),solved());assert.deepEqual(apply(solved(),f+" "+f+"'"),solved());assert.equal(isSolved(apply(solved(),f)),false);}});
test('scramble reversal',()=>{const s="R U R' U' F2 D L B";assert.deepEqual(apply(apply(solved(),s),inverse(s)),solved());});
test('invalid notation',()=>assert.throws(()=>apply(solved(),'X')));
