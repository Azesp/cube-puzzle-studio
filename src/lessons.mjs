import {apply,solved,inverse,isSolved} from './cube.mjs';
export const lessons=[
{title:'1. Single face turn',scramble:'R',hint:'Turn the right face counterclockwise (R prime).'},
{title:'2. Half turn',scramble:'U2',hint:'Turn the upper face twice.'},
{title:'3. Two faces',scramble:'R U',hint:'Undo the upper turn first, then the right turn.'},
{title:'4. Four-move sequence',scramble:"R U R' U'",hint:'Reverse the sequence in reverse order.'},
{title:'5. Cross practice',scramble:'F2 R2',hint:'Restore the displaced white edges using half turns.'},
{title:'6. Corner insertion practice',scramble:"R U R'",hint:'Use the inverse three-turn sequence to restore the corner.'},
{title:'7. Middle layer algorithm practice',scramble:"U R U' R' U' F' U F",hint:'Practice reversing a middle-layer insertion algorithm.'},
{title:'8. Yellow cross algorithm practice',scramble:"F R U R' U' F'",hint:'Reverse the six-turn orientation sequence.'},
{title:'9. Yellow corner algorithm practice',scramble:"R U R' U R U2 R'",hint:'Reverse the seven-turn corner orientation sequence.'}
].map(l=>({...l,answer:inverse(l.scramble)}));
export function exerciseState(i){return apply(solved(),lessons[i].scramble);}
export function completed(state){return isSolved(state);}
