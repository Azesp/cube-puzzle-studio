import {test} from 'node:test';import assert from 'node:assert/strict';import {solved,apply} from '../src/cube.mjs';import {validateLegality} from '../src/legality.mjs';import {solveShallow} from '../src/solver.mjs';import {isSolved} from '../src/cube.mjs';
test('legal turns',()=>{for(const f of 'URFDLB')assert.equal(validateLegality(apply(solved(),f)),true);assert.equal(validateLegality(apply(solved(),"R U F2 L' D B")),true);});
test('single flipped edge rejected',()=>{const s=solved();const e=s.filter(t=>t.p.join(',')==='1,1,0');[e[0].color,e[1].color]=[e[1].color,e[0].color];assert.throws(()=>validateLegality(s));});
test('bounded solver',()=>{const s=apply(solved(),"R U F");const result=solveShallow(s,2);assert.notEqual(result,null);assert.equal(isSolved(apply(s,result)),true);});
