(() => {
 const canvas=document.querySelector('#barCanvas'),scene=document.querySelector('#saloonScene'),toggle=document.querySelector('#motionToggle');
 const context=canvas.getContext('2d',{alpha:false});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let userPaused=reduced.matches,visible=true,loaded=false,raf=0,lastTime=null,elapsed=0;
 const durations=[1900,650,1150,850],cycle=durations.reduce((a,b)=>a+b,0);
 const sprite=new Image();
 function syncControl(){toggle.textContent=userPaused?'播放動畫':'暫停動畫';toggle.setAttribute('aria-pressed',String(userPaused));scene.classList.toggle('motion-paused',userPaused||!visible||document.hidden);}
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
  if(!loaded||userPaused||!visible||document.hidden){lastTime=null;return;}
  if(lastTime!==null)elapsed+=Math.min(time-lastTime,100);
  lastTime=time;draw();raf=requestAnimationFrame(tick);
 }
 function resume(){syncControl();if(loaded&&!userPaused&&visible&&!document.hidden&&!raf){lastTime=null;raf=requestAnimationFrame(tick);}}
 toggle.onclick=()=>{userPaused=!userPaused;resume();};
 document.addEventListener('visibilitychange',resume);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume();},{threshold:0.01}).observe(scene);
 reduced.addEventListener('change',e=>{userPaused=e.matches;resume();});
 sprite.onload=()=>{loaded=true;canvas.width=256;canvas.height=144;draw();scene.dataset.ready='true';resume();};
 sprite.onerror=()=>{toggle.hidden=true;scene.dataset.ready='error';canvas.setAttribute('aria-label','像素酒吧封面暫時無法載入，請重新整理頁面。');};
 sprite.src='cyberpunk-bar-v2.png';
 syncControl();
})();
