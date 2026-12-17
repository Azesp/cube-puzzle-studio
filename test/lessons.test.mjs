import {test} from 'node:test';import assert from 'node:assert/strict';import {apply} from '../src/cube.mjs';import {lessons,exerciseState,completed} from '../src/lessons.mjs';
for(const [i,l] of lessons.entries())test(l.title,()=>{const s=exerciseState(i);assert.equal(completed(s),false);assert.equal(completed(apply(s,l.answer)),true);});
