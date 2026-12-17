const faces={U:[1,1],R:[0,1],F:[2,1],D:[1,-1],L:[0,-1],B:[2,-1]};
export function solved(){return Object.entries(faces).flatMap(([color,[axis,sign]])=>Array.from({length:9},(_,i)=>{const p=[0,0,0],n=[0,0,0];p[axis]=n[axis]=sign;p[(axis+1)%3]=i%3-1;p[(axis+2)%3]=Math.floor(i/3)-1;return {color,p,n};}));}
function rotate(v,a,d){const w=[...v],b=(a+1)%3,c=(a+2)%3;w[b]=-d*v[c];w[c]=d*v[b];return w;}
export function parse(sequence){const tokens=sequence.trim().split(/\s+/).filter(Boolean);if(tokens.some(t=>!/^[URFDLB](2|')?$/.test(t)))throw new Error('Invalid move');return tokens;}
export function apply(state,sequence){return parse(sequence).reduce((s,t)=>{const [a,sign]=faces[t[0]],count=t.endsWith('2')?2:1,d=t.endsWith("'")?sign:-sign;return s.map(st=>{if(st.p[a]!==sign)return st;let {p,n}=st;for(let i=0;i<count;i++){p=rotate(p,a,d);n=rotate(n,a,d);}return {...st,p,n};});},state);}
export function inverse(sequence){return parse(sequence).reverse().map(t=>t.endsWith('2')?t:t.endsWith("'")?t[0]:t+"'").join(' ');}
export function isSolved(state){return state.length===54&&Object.entries(faces).every(([color,[a,s]])=>state.filter(t=>t.n[a]===s).length===9&&state.filter(t=>t.n[a]===s).every(t=>t.color===color));}
