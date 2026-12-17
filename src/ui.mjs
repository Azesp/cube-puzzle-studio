import {lessons,exerciseState,completed} from './lessons.mjs';
import {sampleFace} from './camera.mjs';
import {slots} from './facelets.mjs';
import {validateLegality} from './legality.mjs';

import {encode,decode} from './facelets.mjs';
import {patterns} from './patterns.mjs';
import {createRenderer} from './renderer.mjs';
import {solved,apply,inverse,isSolved} from './cube.mjs';
const $=id=>document.getElementById(id), colors={U:'#fff',D:'#ffdb00',F:'#16a34a',B:'#2563eb',R:'#dc2626',L:'#f97316'};
let activeLesson=null;
let state=solved(),history=[],redo=[],solution=[],view=1;
const renderer=createRenderer($('cube'),colors);
function render(){renderer.render(state);saveProgress();if(activeLesson!==null){$('lessonFeedback').textContent=completed(state)?'Exercise completed! Try the next one.':'Exercise in progress — solve the cube.';}$('status').textContent=isSolved(state)?'Solved':'Scrambled';$('history').textContent='Moves: '+history.join(' ');$('solution').textContent='Remaining reversal: '+solution.map(m=>renderer.toVisible(m)).join(' ');$('next').disabled=!solution.length;}
let busy=false,editing=false,draft=null,selected="U",known=true;
let restoring=true;const storageKey='cube-studio-progress-v1';
function saveProgress(){if(restoring)return false;try{localStorage.setItem(storageKey,JSON.stringify({schema:1,facelets:encode(state),history,redo,solution,known,activeLesson}));return true;}catch{return false;}}
async function move(m){if(busy||editing)return;busy=true;try{await renderer.animate(m);state=apply(state,m);history.push(m);redo=[];solution=[];render();}finally{busy=false;}}
for(const f of 'URFDLB')for(const suffix of ['',"'",'2']){const b=document.createElement('button');b.textContent=f+suffix;b.onclick=()=>move(renderer.toLogical(f+suffix));$('moves').append(b);}
$('view').onclick=()=>renderer.flip();$('reset').onclick=()=>{if(busy)return;activeLesson=null;state=solved();known=true;history=[];redo=[];solution=[];render();};$('scramble').onclick=async()=>{if(busy)return;for(let i=0;i<20;i++)await move('URFDLB'[Math.floor(Math.random()*6)]+['',"'",'2'][Math.floor(Math.random()*3)]);};$('undo').onclick=()=>{if(busy)return;if(history.length){const m=history.pop();state=apply(state,inverse(m));redo.push(m);solution=[];render();}};$('redo').onclick=()=>{if(busy)return;if(redo.length){const m=redo.pop();state=apply(state,m);history.push(m);solution=[];render();}};$('solve').onclick=()=>{if(busy)return;if(!known){$('status').textContent='Calculating solution…';busy=true;const worker=new Worker(new URL('./solver-worker.js',import.meta.url));const finish=()=>{clearTimeout(timeout);worker.terminate();busy=false;};const timeout=setTimeout(()=>{finish();$('status').textContent='Solver timed out; retry';},120000);worker.onerror=()=>{finish();$('status').textContent='Solver could not load';};worker.onmessage=({data})=>{try{if(data.error)throw Error(data.error);if(!isSolved(apply(state,data.moves)))throw Error('Solution does not match cube');solution=data.moves.split(' ').filter(Boolean);render();}catch(e){$('status').textContent=e.message;}finally{finish();}};worker.postMessage(encode(state));return;}solution=inverse(history.join(' ')).split(' ').filter(Boolean);render();};$('next').onclick=async()=>{if(busy||editing||!solution.length)return;busy=true;try{await renderer.animate(solution[0]);state=apply(state,solution.shift());if(known)history.pop();redo=[];render();}finally{busy=false;}};render();
function editMode(on){if(!on)stopCamera();editing=on;renderer.setTurnMode(!on&&$('turnMode').checked);$('editor').hidden=!on;for(const el of document.querySelectorAll('#moves button,#scramble,#reset,#undo,#redo,#solve,#next,#loadPattern,#edit'))el.disabled=on;if(!on)render();}
for(const f of 'URFDLB'){const b=document.createElement('button');b.textContent=f;b.style.background=colors[f];b.style.color=f==='B'?'white':'black';b.onclick=()=>{selected=f;$('validation').textContent='Selected '+f;};$('palette').append(b);}
$('edit').onclick=()=>{if(busy)return;draft=state.map(t=>({...t}));editMode(true);renderer.render(draft);};
renderer.setPicker(t=>{if(!editing||t.p.filter(Boolean).length===1)return;draft=draft.map(x=>x===t?{...x,color:selected}:x);renderer.render(draft);});
$('cancel').onclick=()=>editMode(false);
$('accept').onclick=()=>{try{const candidate=decode(encode(draft));validateLegality(candidate);activeLesson=null;state=candidate;known=false;history=[];redo=[];solution=[];editMode(false);$('status').textContent='Cube legality checks passed';}catch(e){$('validation').textContent=e.message;}};
for(const p of patterns){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;$('pattern').append(o);}
$('loadPattern').onclick=()=>{if(busy||editing)return;const p=patterns.find(x=>x.id===$('pattern').value);if(!p)return;activeLesson=null;state=apply(solved(),p.moves);known=true;history=p.moves.split(' ');redo=[];solution=[];render();};

let playing=false;$('play').onclick=async()=>{if(playing||editing||busy)return;playing=true;try{while(playing&&solution.length&&!editing){await $('next').onclick();await new Promise(r=>setTimeout(r,Number($('delay').value)));}}finally{playing=false;}};$('pause').onclick=()=>playing=false;

let stream=null;function stopCamera(){stream?.getTracks().forEach(t=>t.stop());stream=null;$('camera').srcObject=null;}
$('cameraStart').onclick=async()=>{try{stopCamera();const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(!editing){s.getTracks().forEach(t=>t.stop());return;}stream=s;$('camera').srcObject=s;await $('camera').play();}catch(e){$('validation').textContent=e.message;}};
$('cameraStop').onclick=stopCamera;window.addEventListener('pagehide',stopCamera);
$('capture').onclick=()=>{try{if(!editing||!stream)return;const face=$('cameraFace').value,offset='URFDLB'.indexOf(face)*9,colors=sampleFace($('camera'));if(colors[4]!==face)throw Error('Centre colour does not match selected face');const target=slots().slice(offset,offset+9);draft=draft.map(t=>{const i=target.findIndex(s=>s.p.every((v,j)=>v===t.p[j])&&s.n.every((v,j)=>v===t.n[j]));return i<0? t:{...t,color:colors[i]};});renderer.render(draft);$('validation').textContent='Face captured. Review colours before validation.';}catch(e){$('validation').textContent=e.message;}};

renderer.setTurnHandler(move);$('turnMode').onchange=()=>renderer.setTurnMode($('turnMode').checked&&!editing);

for(const [i,l] of lessons.entries()){const o=document.createElement('option');o.value=String(i);o.textContent=l.title;$('lesson').append(o);}
$('startLesson').onclick=()=>{if(busy||editing)return;activeLesson=Number($('lesson').value);state=exerciseState(activeLesson);known=true;history=lessons[activeLesson].scramble.split(' ');redo=[];solution=[];render();};
$('lessonHint').onclick=()=>{if(activeLesson!==null)$('lessonFeedback').textContent=lessons[activeLesson].hint+' (from the starting position)';};
$('lessonAnswer').onclick=()=>{if(activeLesson===null||busy||editing)return;$('solve').onclick();};
$('nextLesson').onclick=()=>{if(busy||editing||activeLesson===null||!completed(state))return;$('lesson').value=String(Math.min(activeLesson+1,lessons.length-1));$('startLesson').onclick();};

$('resetOrientation').onclick=()=>{renderer.resetOrientation();render();};$('cube').addEventListener('pointerup',()=>{if(!editing&&!busy)render();});

try{const raw=localStorage.getItem(storageKey);if(raw){const saved=JSON.parse(raw);if(saved.schema!==1)throw Error('Unknown save format');const candidate=decode(saved.facelets);validateLegality(candidate);const validMoves=a=>Array.isArray(a)&&a.every(m=>typeof m==='string'&&/^[URFDLB](2|')?$/.test(m));if(![saved.history,saved.redo,saved.solution].every(validMoves))throw Error('Invalid saved moves');state=candidate;history=saved.history;redo=saved.redo;solution=saved.solution;known=saved.known===true&&encode(apply(solved(),history.join(' ')))===saved.facelets;if(!known)history=[];if(solution.length&&!isSolved(apply(state,solution.join(' '))))solution=[];activeLesson=Number.isInteger(saved.activeLesson)&&saved.activeLesson>=0&&saved.activeLesson<lessons.length?saved.activeLesson:null;if(activeLesson!==null)$('lesson').value=String(activeLesson);}}catch{try{localStorage.removeItem(storageKey);}catch{}}finally{restoring=false;render();}
window.addEventListener('cube-before-refresh',e=>{if(busy||editing||!saveProgress())e.preventDefault();});
