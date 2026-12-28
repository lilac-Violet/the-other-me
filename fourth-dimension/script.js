(() => {
  const $ = (selector) => document.querySelector(selector);
  const dimensionData = {
    1: {kicker:"ONE DIRECTION",title:"A line",text:"A line has length. You can move forwards or backwards along one axis. Add a new independent direction and a new kind of shape becomes possible.",equation:"1D  →  length",svg:'<path d="M65 105H235" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="65" cy="105" r="5" fill="#df774d"/><circle cx="235" cy="105" r="5" fill="#df774d"/>'},
    2: {kicker:"TWO DIRECTIONS",title:"A square",text:"Add a direction at right angles to the first and a line can sweep out a square. Now a flat shape has both length and width.",equation:"2D  →  length × width",svg:'<path d="M85 55H215V185H85Z" fill="#dce5dc" stroke="currentColor" stroke-width="2.5"/><path d="M85 55 215 185" stroke="#df774d" stroke-width="1.5" stroke-dasharray="4 5"/>'},
    3: {kicker:"THREE DIRECTIONS",title:"A cube",text:"Add depth, perpendicular to both existing directions. A square can sweep through space to make a cube — the kind of space we move through every day.",equation:"3D  →  length × width × depth",svg:'<path d="M70 78 155 35 240 78 155 121Z M70 78V174L155 217V121 M240 78V174L155 217" fill="#dce5dc" fill-opacity=".65" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>'},
    4: {kicker:"FOUR DIRECTIONS",title:"A tesseract",text:"Add one more independent direction — often labelled W. We cannot point to it in ordinary space, but we can calculate a 4D shape and study its 3D projections.",equation:"4D  →  length × width × depth × W",svg:'<path d="M65 70 150 28 235 70 150 112Z M65 70V165L150 207V112 M235 70V165L150 207 M95 83 150 56 205 83 150 110Z M95 83V145L150 173V110 M205 83V145L150 173 M65 70 95 83 M150 28 150 56 M235 70 205 83 M150 112 150 110 M65 165 95 145 M235 165 205 145 M150 207 150 173" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'}
  };
  const visual = $("#dimensionVisual");
  document.querySelectorAll(".dimension-tab").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll(".dimension-tab").forEach(item => item.classList.toggle("active", item === button));
    const data = dimensionData[button.dataset.dimension];
    $("#dimensionKicker").textContent = data.kicker;
    $("#dimensionTitle").textContent = data.title;
    $("#dimensionText").textContent = data.text;
    $("#dimensionEquation").textContent = data.equation;
    visual.innerHTML = '<svg viewBox="0 0 300 230" aria-hidden="true">' + data.svg + '</svg>';
  }));

  const canvas = $("#tesseractCanvas");
  const ctx = canvas.getContext("2d");
  const sliders = {xw:$("#xwSlider"),yw:$("#ywSlider"),zw:$("#zwSlider")};
  const outputs = {xw:$("#xwValue"),yw:$("#ywValue"),zw:$("#zwValue")};
  let angles = {xw:24,yw:-18,zw:12}, auto = true, dragging = false, last = null, animationId;
  const vertices = [];
  for (let i=0;i<16;i++) vertices.push([(i&1)?1:-1,(i&2)?1:-1,(i&4)?1:-1,(i&8)?1:-1]);
  const edges = [];
  for(let i=0;i<16;i++) for(let bit=0;bit<4;bit++){const j=i^(1<<bit);if(i<j)edges.push([i,j,bit]);}
  const rotate=(p,a,b,t)=>{const c=Math.cos(t),s=Math.sin(t),q=p[a]*c-p[b]*s;p[a]=q;p[b]=p[a]*s+p[b]*c;};
  function project(v) {
    const p=v.slice();
    rotate(p,0,3,angles.xw*Math.PI/180);
    rotate(p,1,3,angles.yw*Math.PI/180);
    rotate(p,2,3,angles.zw*Math.PI/180);
    const w=3.3/(3.3-p[3]);
    const x=(p[0]*.92+p[2]*.22)*w;
    const y=(p[1]*.92-p[2]*.18)*w;
    return {x,y,z:p[2],w:p[3]};
  }
  function resize(){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function draw(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    ctx.clearRect(0,0,width,height);
    const points=vertices.map(project),scale=Math.min(width*.29,height*.35);
    const screen=points.map(p=>({x:width/2+p.x*scale,y:height/2+p.y*scale,z:p.z,w:p.w}));
    edges.sort((a,b)=>((points[a[0]].w+points[a[1]].w)-(points[b[0]].w+points[b[1]].w)));
    edges.forEach(([a,b,bit])=>{
      const p=screen[a],q=screen[b];
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
      ctx.strokeStyle=bit===3?"rgba(231,160,111,.88)":"rgba(201,224,201,.62)";
      ctx.lineWidth=bit===3?2.1:1.25;ctx.stroke();
    });
    screen.forEach((p,i)=>{
      ctx.beginPath();ctx.arc(p.x,p.y,2.6+(p.w+1)*.45,0,Math.PI*2);
      ctx.fillStyle=i%2?"#e7a06f":"#d9e7d6";ctx.fill();
    });
    $("#rotationReadout").textContent=`XW ${Math.round(angles.xw)}° · YW ${Math.round(angles.yw)}° · ZW ${Math.round(angles.zw)}°`;
  }
  function sync(){
    Object.keys(sliders).forEach(key=>{sliders[key].value=angles[key];outputs[key].value=Math.round(angles[key])+"°";});
    draw();
  }
  Object.keys(sliders).forEach(key=>sliders[key].addEventListener("input",()=>{angles[key]=Number(sliders[key].value);outputs[key].value=Math.round(angles[key])+"°";draw();}));
  $("#pauseButton").addEventListener("click",()=>{auto=!auto;$("#pauseButton").textContent=auto?"Ⅱ Pause":"▶ Resume";});
  $("#resetButton").addEventListener("click",()=>{angles={xw:24,yw:-18,zw:12};auto=true;$("#pauseButton").textContent="Ⅱ Pause";sync();});
  canvas.addEventListener("pointerdown",event=>{dragging=true;last={x:event.clientX,y:event.clientY};canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener("pointermove",event=>{if(!dragging||!last)return;const dx=event.clientX-last.x,dy=event.clientY-last.y;last={x:event.clientX,y:event.clientY};angles.yw+=dx*.65;angles.xw+=dy*.65;sync();});
  const stopDrag=()=>{dragging=false;last=null;};canvas.addEventListener("pointerup",stopDrag);canvas.addEventListener("pointercancel",stopDrag);
  function animate(){if(auto&&!dragging){angles.zw+=.12;angles.yw+=.045;sync();}animationId=requestAnimationFrame(animate);}
  if("ResizeObserver" in window){new ResizeObserver(()=>{resize();draw();}).observe(canvas);}else window.addEventListener("resize",()=>{resize();draw();});
  resize();sync();animate();

  const answerButtons=[...document.querySelectorAll(".answer")];
  answerButtons.forEach(button=>button.addEventListener("click",()=>{
    const correct=button.dataset.answer==="b";
    answerButtons.forEach(item=>{item.disabled=true;if(item.dataset.answer==="b")item.classList.add("correct");});
    if(!correct)button.classList.add("incorrect");
    $("#quizFeedback").textContent=correct?"Exactly. A tesseract is the 4D analogue of a cube. Just as a cube has six square faces, a tesseract has eight cubic cells.":"Not quite. The answer is B: a cube. A tesseract extends the cube idea into a fourth spatial dimension.";
    $("#tryAgain").hidden=false;
  }));
  $("#tryAgain").addEventListener("click",()=>{answerButtons.forEach(item=>{item.disabled=false;item.classList.remove("correct","incorrect");});$("#quizFeedback").textContent="Choose an answer to reveal the explanation.";$("#tryAgain").hidden=true;});
})();