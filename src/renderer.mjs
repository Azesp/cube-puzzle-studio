export function createRenderer(host,colors){
host.style.cssText='height:340px;perspective:750px;touch-action:none;display:grid;place-items:center;overflow:hidden';
const scene=document.createElement('div');scene.style.cssText='position:relative;width:0;height:0;transform-style:preserve-3d';host.replaceChildren(scene);
let yaw=-35,pitch=-25,drag=null,tiles=[],picked=null,travel=0,onPick=null;
function orbit(){scene.style.transform='rotateX('+pitch+'deg) rotateY('+yaw+'deg)';}
orbit();
host.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];travel=0;picked=tiles.find(x=>x.tile===e.target)?.t;host.setPointerCapture(e.pointerId);});
host.addEventListener('pointermove',e=>{if(!drag)return;travel+=Math.abs(e.clientX-drag[0])+Math.abs(e.clientY-drag[1]);yaw+=(e.clientX-drag[0])*.6;pitch=Math.max(-89,Math.min(89,pitch-(e.clientY-drag[1])*.6));drag=[e.clientX,e.clientY];orbit();});
host.addEventListener('pointerup',()=>{if(drag&&travel<8&&picked)onPick?.(picked);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(event,()=>drag=null);
function render(state){scene.replaceChildren();tiles=state.map(t=>{const wrapper=document.createElement('div');wrapper.style.cssText='position:absolute;transform-style:preserve-3d;width:0;height:0';const tile=document.createElement('div');const [x,y,z]=t.p.map(v=>v*52),[nx,ny,nz]=t.n;const rotation=nx?'rotateY('+(nx*90)+'deg)':ny?'rotateX('+(ny*90)+'deg)':nz<0?'rotateY(180deg)':'';tile.style.cssText='position:absolute;width:50px;height:50px;left:-25px;top:-25px;box-sizing:border-box;border:3px solid #151515;border-radius:5px;backface-visibility:hidden;background:'+colors[t.color];tile.style.transform='translate3d('+(x+nx*26)+'px,'+(-y-ny*26)+'px,'+(z+nz*26)+'px) '+rotation;wrapper.append(tile);scene.append(wrapper);return {wrapper,t,tile};});}
async function animate(move){const map={U:[1,1],D:[1,-1],R:[0,1],L:[0,-1],F:[2,1],B:[2,-1]};const [axis,sign]=map[move[0]];const degrees=(move.endsWith("'")?-1:1)*(move.endsWith('2')?180:90)*sign*(axis===1?1:-1);const name=['X','Y','Z'][axis];const selected=tiles.filter(({t})=>t.p[axis]===sign);await Promise.all(selected.map(({wrapper})=>wrapper.animate([{transform:'rotate'+name+'(0deg)'},{transform:'rotate'+name+'('+degrees+'deg)'}],{duration:220,fill:'forwards',easing:'ease-in-out'}).finished));}
return {render,animate,setPicker(fn){onPick=fn;},flip(){yaw+=180;orbit();}};
}
