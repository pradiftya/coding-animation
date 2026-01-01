/* ===== CANVAS ===== */
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
canvas.width = innerWidth;
canvas.height = innerHeight;

/* ===== AUDIO ===== */
let audioCtx, analyser, dataArray;
let bass = 0;

/* ===== BUFFER ===== */
const buffer=document.createElement("canvas");
const btx=buffer.getContext("2d");
buffer.width=canvas.width;
buffer.height=canvas.height;

const GAP=6;
let particles=[];
let isExploding=false;
let rocket=null;

/* ===== TEXT EXTRA ===== */
let showLove=false;
let loveAlpha=0;
let loveY=0;

/* ===== BACKGROUND ===== */
const stars=[], meteors=[], sparks=[];

/* STARS */
for(let i=0;i<120;i++){
  stars.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    r:Math.random()*1.5+0.5,
    a:Math.random(),
    da:Math.random()*0.02+0.005
  });
}

/* ===== PARTICLE ===== */
class Particle{
  constructor(x,y){
    this.tx=x; this.ty=y;
    this.x=canvas.width/2;
    this.y=canvas.height/2;
    this.vx=0; this.vy=0;
    this.base=2+Math.random()*2;
    this.r=this.base;
    this.color=`hsl(${Math.random()*360},100%,70%)`;
    this.alpha=Math.random();
    this.da=Math.random()*0.03+0.01;
  }
  explode(){
    const a=Math.random()*Math.PI*2;
    const f=Math.random()*18+10;
    this.vx=Math.cos(a)*f;
    this.vy=Math.sin(a)*f;
  }
  update(){
    if(isExploding){
      this.x+=this.vx;
      this.y+=this.vy;
      this.vx*=0.94;
      this.vy*=0.94;
    }else{
      this.x+=(this.tx-this.x)*0.08;
      this.y+=(this.ty-this.y)*0.08;
    }
    this.alpha+=this.da;
    if(this.alpha>1||this.alpha<0.3) this.da*=-1;
    this.r=this.base + bass*0.03;
  }
  draw(){
    ctx.globalAlpha=this.alpha;
    ctx.shadowBlur=20 + bass*0.4;
    ctx.shadowColor=this.color;
    ctx.fillStyle=this.color;
    ctx.beginPath();
    ctx.arc(this.x,this.y,this.r,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.globalAlpha=1;
  }
}

/* ===== ROCKET ===== */
class Rocket{
  constructor(){
    this.x=canvas.width/2;
    this.y=canvas.height+50;
    this.vy=-12;
    this.exploded=false;
  }
  update(){
    this.y+=this.vy;
    ctx.strokeStyle="orange";
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.moveTo(this.x,this.y+20);
    ctx.lineTo(this.x,this.y+50);
    ctx.stroke();
    if(this.y<canvas.height/2){
      this.exploded=true;
      explode();
    }
  }
  draw(){
    ctx.fillStyle="white";
    ctx.beginPath();
    ctx.arc(this.x,this.y,4,0,Math.PI*2);
    ctx.fill();
  }
}

/* ===== BUILD TEXT ===== */
function buildText(text){
  particles=[];
  btx.clearRect(0,0,buffer.width,buffer.height);
  let size=(text==="3"||text==="2"||text==="1")?220:90;
  btx.font=`bold ${size}px Arial`;
  btx.fillStyle="white";
  btx.textAlign="center";
  btx.textBaseline="middle";
  btx.fillText(text,buffer.width/2,buffer.height/2);

  const img=btx.getImageData(0,0,buffer.width,buffer.height).data;
  for(let y=0;y<buffer.height;y+=GAP){
    for(let x=0;x<buffer.width;x+=GAP){
      if(img[(y*buffer.width+x)*4+3]>0){
        particles.push(new Particle(x,y));
      }
    }
  }
}

/* ===== EXPLODE ===== */
function explode(){
  isExploding=true;
  particles.forEach(p=>p.explode());
  setTimeout(()=>{
    isExploding=false;
    buildText("SELAMAT TAHUN BARU 2026");
    setTimeout(()=>{
      showLove=true;
      loveAlpha=0;
      loveY=canvas.height/2 + 90;
    },800);
  },1000);
}

/* ===== AUDIO UPDATE ===== */
function updateAudio(){
  if(!analyser) return;
  analyser.getByteFrequencyData(dataArray);
  bass=dataArray.slice(0,20).reduce((a,b)=>a+b,0)/20;
}

/* ===== DRAW EXTRA TEXT ===== */
function drawLoveText(){
  if(!showLove) return;
  loveAlpha+=0.02;
  if(loveAlpha>1) loveAlpha=1;
  loveY += (canvas.height/2 + 60 - loveY) * 0.08;

  ctx.globalAlpha=loveAlpha;
  ctx.font="bold 36px Arial";
  ctx.textAlign="center";
  ctx.textBaseline="top";
  ctx.shadowBlur=25 + bass*0.5;
  ctx.shadowColor="hotpink";
  ctx.fillStyle="pink";
  ctx.fillText("🫰🏻LOVE YOU ALL🫰🏻", canvas.width/2, loveY);
  ctx.shadowBlur=0;
  ctx.globalAlpha=1;
}

/* ===== BACKGROUND ===== */
function drawBackground(){
  stars.forEach(s=>{
    s.a+=s.da;
    if(s.a<0.2||s.a>1) s.da*=-1;
    ctx.globalAlpha=s.a;
    ctx.fillStyle="white";
    ctx.beginPath();
    ctx.arc(s.x,s.y,s.r + bass*0.01,0,Math.PI*2);
    ctx.fill();
  });
  ctx.globalAlpha=1;
}

/* ===== ANIMATE ===== */
function animate(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  updateAudio();
  drawBackground();
  if(rocket){
    rocket.update();
    rocket.draw();
    if(rocket.exploded) rocket=null;
  }
  particles.forEach(p=>{p.update();p.draw();});
  drawLoveText();
  requestAnimationFrame(animate);
}

/* ===== SEQUENCE ===== */
const texts=["3","2","1","2026"];
let idx=0;
function nextText(){
  if(idx>=texts.length) return;
  buildText(texts[idx]);
  if(texts[idx]==="2026"){
    setTimeout(()=>rocket=new Rocket(),500);
  }
  idx++;
  setTimeout(nextText,1200);
}

/* ===== START ===== */
document.getElementById("start").onclick=()=>{
  audioCtx=new AudioContext();
  analyser=audioCtx.createAnalyser();
  analyser.fftSize=256;
  dataArray=new Uint8Array(analyser.frequencyBinCount);
  const audio=new Audio("https://WhatsApp Audio 2025-12-31 at 19.20.20.mpeg");
  audio.loop=true;
  const src=audioCtx.createMediaElementSource(audio);
  src.connect(analyser);
  analyser.connect(audioCtx.destination);
  audio.play();

  document.getElementById("start").remove();
  animate();
  nextText(); // START SEQUENCE, 3 muncul sekali
};

window.onresize=()=>{
  canvas.width=innerWidth;
  canvas.height=innerHeight;
  buffer.width=canvas.width;
  buffer.height=canvas.height;
};