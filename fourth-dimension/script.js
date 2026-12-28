(() => {
  const $ = (s) => document.querySelector(s);
  const canvas = $("#tesseract");
  const ctx = canvas.getContext("2d");
  const sliders = ["xw","yw","zw","xy"];
  const angles = {xw:24,yw:32,zw:12,xy:0};
  let paused = false, dragging = false, lastX = 0, lastY = 0, raf = 0;
  const vertices = [];
  for(let i=0;i<16;i++) vertices.push([i&1?1:-1,i&2?1:-1,i&4?1:-1,i&8?1:-1]);
  const edges = [];
  for(let i=0;i<16;i++) for(let bit=0;bit<4;bit++){const j=i^(1<<bit);if(i<j)edges.push([i,j,bit]);}
  const rad = d => d*Math.PI/180;
  function rotate4(p, plane, a){
    const [i,j]=plane, c=Math.cos(a),s=Math.sin(a),q=p.slice();
    q[i]=p[i]*c-p[j]*s;q[j]=p[i]*s+p[j]*c;return q;
  }
  function project(p){
    let q=p.slice();
    q=rotate4(q,[0,3],rad(angles.xw));
    q=rotate4(q,[1,3],rad(angles.yw));
    q=rotate4(q,[2,3],rad(angles.zw));
    q=rotate4(q,[0,1],rad(angles.xy));
    const w=3.5/(3.5-q[3]);
    const x=q[0]*w,y=q[1]*w,z=q[2]*w;
    const perspective=4.2/(4.2-z);
    return [x*perspective,y*perspective,z,q[3]];
  }
  function draw(){
    const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,scale=Math.min(w,h)*.235;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.strokeStyle="rgba(226,235,224,.09)";ctx.lineWidth=1;
    for(let r=35;r<Math.min(w,h)*.45;r+=35){ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
    const pts=vertices.map(project).map(p=>({x:cx+p[0]*scale,y:cy-p[1]*scale,z:p[2],w:p[3]}));
    const ordered=edges.map(([a,b,axis])=>({a:pts[a],b:pts[b],axis,depth:(pts[a].z+pts[b].z)/2})).sort((a,b)=>a.depth-b.depth);
    ordered.forEach(e=>{
      const hidden=e.axis===3;
      ctx.beginPath();ctx.moveTo(e.a.x,e.a.y);ctx.lineTo(e.b.x,e.b.y);
      ctx.strokeStyle=hidden?"rgba(217,119,77,.82)":"rgba(189,215,193,.82)";
      ctx.lineWidth=hidden?2.5:1.7;ctx.stroke();
    });
    pts.forEach((p,i)=>{
      ctx.beginPath();ctx.arc(p.x,p.y, i%2===0?4:3,0,Math.PI*2);
      ctx.fillStyle=i%2===0?"#e28b61":"#d8e4d7";ctx.fill();
    });
    ctx.fillStyle="rgba(224,232,221,.55)";ctx.font="12px monospace";ctx.textAlign="center";
    ctx.fillText("W",cx+scale*1.55,cy-scale*1.18);
  }
  function resize(){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.width*650/900*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.width*650/900*dpr);draw();
  }
  // Canvas uses CSS-sized coordinates after DPR scaling.
  function render(){
    if(!paused){if(!dragging){angles.xw+=.10;angles.yw+=.065;sliders.forEach(k=>{$("#"+k+"-value").textContent=Math.round(angles[k])+"°";$("#"+k).value=Math.round(angles[k]);});}}
    draw();raf=requestAnimationFrame(render);
  }
  sliders.forEach(k=>$("#"+k).addEventListener("input",e=>{angles[k]=Number(e.target.value);$("#"+k+"-value").textContent=angles[k]+"°";draw();}));
  $("#pause-btn").addEventListener("click",()=>{paused=!paused;$("#pause-btn").textContent=paused?"▶ Resume":"Ⅱ Pause";$("#rotation-status").textContent=paused?"ROTATION PAUSED":"ROTATION ACTIVE";});
  $("#reset-btn").addEventListener("click",()=>{Object.assign(angles,{xw:24,yw:32,zw:12,xy:0});sliders.forEach(k=>{$("#"+k).value=angles[k];$("#"+k+"-value").textContent=angles[k]+"°";});paused=true;$("#pause-btn").textContent="▶ Resume";$("#rotation-status").textContent="ROTATION PAUSED";draw();});
  function pointerDown(e){dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture?.(e.pointerId);}
  function pointerMove(e){if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;angles.xy+=dx*.55;angles.xw+=dy*.55;sliders.forEach(k=>{$("#"+k).value=Math.max(-180,Math.min(180,angles[k]));$("#"+k+"-value").textContent=Math.round(angles[k])+"°";});draw();}
  canvas.addEventListener("pointerdown",pointerDown);canvas.addEventListener("pointermove",pointerMove);["pointerup","pointercancel","lostpointercapture"].forEach(ev=>canvas.addEventListener(ev,()=>dragging=false));
  window.addEventListener("resize",resize);resize();render();

  const slice=$("#slice-range"),sliceShape=$("#slice-shape"),slicePlane=document.querySelector(".slice-plane");
  function updateSlice(){const v=Number(slice.value);$("#slice-value").textContent=v+"%";slicePlane.style.top=(15+v*.7)+"%";const width=25+Math.sin(v/100*Math.PI)*75;sliceShape.style.width=width*2.1+"px";sliceShape.style.height=width*2.1+"px";$("#slice-caption").textContent=v<15?"Near the edge, the cross-section is tiny.":v>85?"As the slice approaches the far edge, it becomes small again.":"Move toward the middle: the cross-section grows, then shrinks."; }
  slice.addEventListener("input",updateSlice);updateSlice();

  const questions=[
    {q:"How many spatial directions does a 4D object have?",a:["Three, plus time","Four independent spatial directions","Four directions, but one is diagonal"],correct:1,why:"A fourth spatial dimension means one more independent direction—not time."},
    {q:"What is the tesseract on your screen?",a:["A real 4D object displayed directly","A 3D shadow/projection of a 4D hypercube","A cube with a hole inside"],correct:1,why:"The drawing is a projection. It helps us see relationships, but it is not the full 4D object."},
    {q:"How many cubic cells make up the boundary of a tesseract?",a:["Four","Six","Eight"],correct:2,why:"A tesseract has eight cubic cells, just as a cube has six square faces."}
  ];
  let qi=0,score=0,answered=false;
  function showQuestion(){
    const q=questions[qi];answered=false;$("#quiz-step").textContent="QUESTION 0"+(qi+1)+" / 03";$("#quiz-progress-fill").style.width=((qi+1)/3*100)+"%";$("#question-text").textContent=q.q;$("#quiz-feedback").textContent="";$("#quiz-score").textContent="SCORE "+score+" / 3";$("#next-question").disabled=true;$("#next-question").textContent=qi===2?"See results →":"Next question →";
    $("#answers").innerHTML="";q.a.forEach((answer,i)=>{const b=document.createElement("button");b.className="answer";b.type="button";b.textContent=answer;b.addEventListener("click",()=>choose(i));$("#answers").appendChild(b);});
  }
  function choose(i){if(answered)return;answered=true;const q=questions[qi],buttons=[...document.querySelectorAll(".answer")];buttons.forEach((b,n)=>{b.disabled=true;if(n===q.correct)b.classList.add("correct");else if(n===i)b.classList.add("incorrect");});if(i===q.correct)score++;$("#quiz-feedback").textContent=(i===q.correct?"✓ Correct! ":"Not quite. ")+q.why;$("#quiz-score").textContent="SCORE "+score+" / 3";$("#next-question").disabled=false;}
  $("#next-question").addEventListener("click",()=>{if(!answered)return;if(qi<2){qi++;showQuestion();}else{$("#quiz-card").innerHTML='<div class="results"><p class="eyebrow">FIELD NOTES COMPLETE</p><h3>You scored '+score+' / 3</h3><p>'+(score===3?"Excellent dimensional thinking. Keep exploring!":score===2?"Nice work. One more look around the lab might make it click.":"Every new dimension starts with a question. Try the lab again and take another shot.")+'</p><button class="button button-dark" id="retry-quiz" type="button">↺ Try again</button></div>';$("#retry-quiz").addEventListener("click",()=>{qi=0;score=0;$("#quiz-card").innerHTML='<div class="quiz-progress"><span id="quiz-step"></span><div><i id="quiz-progress-fill"></i></div></div><h3 id="question-text"></h3><div class="answers" id="answers"></div><div class="quiz-feedback" id="quiz-feedback" aria-live="polite"></div><div class="quiz-footer"><span id="quiz-score"></span><button class="button button-dark" id="next-question" type="button" disabled></button></div>';$("#next-question").addEventListener("click",nextQuiz);showQuestion();});}});
  function nextQuiz(){if(!answered)return;if(qi<2){qi++;showQuestion();}}
  showQuestion();
})();