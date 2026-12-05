(() => {
 const canvas=document.querySelector('#barCanvas'),scene=document.querySelector('#saloonScene');
 const context=canvas.getContext('2d',{alpha:false});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=true,loaded=false,raf=0,lastTime=null,elapsed=0;
 const durations=[1900,650,1150,850],cycle=durations.reduce((a,b)=>a+b,0);
 const sprite=new Image();
 function syncMotion(){scene.classList.toggle('motion-paused',reduced.matches||!visible||document.hidden);}
 function draw(){
  let cursor=elapsed%cycle,frame=0;
  while(cursor>=durations[frame]&&frame<3){cursor-=durations[frame];frame++;}
  const width=Math.floor(sprite.naturalWidth/2),height=Math.floor(sprite.naturalHeight/2);
  context.imageSmoothingEnabled=false;
  context.drawImage(sprite,(frame%2)*width,Math.floor(frame/2)*height,width,height,0,0,canvas.width,canvas.height);
  canvas.dataset.frame=String(frame);
 }
 function tick(time){
  raf=0;
  if(!loaded||reduced.matches||!visible||document.hidden){lastTime=null;return;}
  if(lastTime!==null)elapsed+=Math.min(time-lastTime,100);
  lastTime=time;draw();raf=requestAnimationFrame(tick);
 }
 function resume(){syncMotion();if(loaded&&!reduced.matches&&visible&&!document.hidden&&!raf){lastTime=null;raf=requestAnimationFrame(tick);}}
 document.addEventListener('visibilitychange',resume);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume();},{threshold:0.01}).observe(scene);
 reduced.addEventListener('change',resume);
 sprite.onload=()=>{loaded=true;canvas.width=256;canvas.height=144;draw();scene.dataset.ready='true';resume();};
 sprite.onerror=()=>{scene.dataset.ready='error';canvas.setAttribute('aria-label','像素酒吧封面暫時無法載入，請重新整理頁面。');};
 sprite.src='cyberpunk-bar-v2.png';
 syncMotion();
})();
