let ready=false;
self.onmessage=({data})=>{try{if(!ready){importScripts('../vendor/cube.js','../vendor/solve.js');Cube.initSolver();ready=true;}const cube=Cube.fromString(data);const moves=cube.isSolved()?'':cube.solve(30);if(!cube.move(moves).isSolved())throw Error('Solver verification failed');self.postMessage({moves});}catch(e){self.postMessage({error:String(e.message||e)});}};
