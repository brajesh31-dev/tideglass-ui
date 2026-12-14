// Self-contained Tideglass component; sync shared helpers with npm run build:components.
// Tideglass UI. Copyright (c) 2026 Brajesh Kumar. MIT.
const common = `
:host{display:block;color:var(--tg-ink,#e5f8f5);font:inherit;color-scheme:dark}
*{box-sizing:border-box}button,input{font:inherit;color:inherit}
button{border:1px solid var(--tg-edge,#548a87);background:var(--tg-button,#143b40);cursor:pointer}
button:disabled{cursor:not-allowed;opacity:.55}
button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--tg-accent,#99f0cf);outline-offset:4px}
[hidden]{display:none!important}.hint{font:600 .77rem/1.4 ui-monospace,monospace;letter-spacing:.08em;color:var(--tg-muted,#b9d7d1)}
@media(prefers-reduced-motion:reduce){*,*::after,*::before{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
const fire=(el,name,detail)=>el.dispatchEvent(new CustomEvent(name,{detail,bubbles:true,composed:true}));
const Base=globalThis.HTMLElement??class {};
class TideElement extends Base {
  mount(css, html){const r=this.attachShadow({mode:'open'});r.innerHTML='<style>'+common+css+'</style>'+html;return r;}
  connectedCallback(){this.update();}
  attributeChangedCallback(){this.update();}
  text(attr,fallback){return this.getAttribute(attr)||fallback;}
}
function bound(value,min=0,max=100,fallback=min){
  const n=value===null||value===''?fallback:Number(value);
  return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
}

const deckStyle = `
.diagram{display:block;width:100%;height:auto;border-radius:.52rem;isolation:isolate;overflow:hidden;margin:.55rem 0;background:#0b2934;border:1px solid #527a78}
.metal-edge{stroke:#82a99d;stroke-width:1;fill:none}.struct{fill:#142e39;stroke:#a4c8b6;stroke-width:.9}.etch{fill:none;stroke:#9fc6b8;stroke-opacity:.48;stroke-width:.6}
.cut{fill:#0a222d;stroke:#4c7e78;stroke-width:.8}.paper{fill:#cfe4cf;font:600 7px ui-monospace,monospace;letter-spacing:.8px}
`;
const instrument=(art,body='0 0 240 72')=>'<svg class="diagram" viewBox="'+body+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+art+'</svg>';
const alloy='<linearGradient id="alloy" x2=".12" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#bbcab0"/><stop offset=".26" stop-color="#728984"/><stop offset=".53" stop-color="#35565a"/><stop offset="1" stop-color="#15313d"/></linearGradient>';
const water='<linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#aee2b6"/><stop offset=".20" stop-color="#5da9a0"/><stop offset=".51" stop-color="#367d81"/><stop offset="1" stop-color="#174052"/></linearGradient>';
const n1=n=>Number(n.toFixed(2));
const lowMotion=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??true;
class Damped{
  constructor(owner,draw,k=150,c=19){this.owner=owner;this.draw=draw;this.k=k;this.c=c;this.x=0;this.v=0;this.goal=0;this.frame=0;}
  to(goal,kick=0){
    if(lowMotion()||!this.owner.isConnected){cancelAnimationFrame(this.frame);this.frame=0;this.x=this.goal=goal;this.v=0;this.draw(goal,0);return;}
    if(this.goal===goal&&!kick)return;
    this.goal=goal;this.v+=kick;
    if(!this.frame){this.t=performance.now();this.frame=requestAnimationFrame(this.step);}
  }
  step=(now)=>{
    this.frame=0;
    if(!this.owner.isConnected||lowMotion()){this.x=this.goal;this.v=0;this.draw(this.x,0);return;}
    const dt=Math.min(.033,Math.max(0,(now-this.t)/1000));this.t=now;
    const steps=Math.max(1,Math.ceil(dt/.008));
    for(let i=0;i<steps;i++){const h=dt/steps;this.v+=((this.goal-this.x)*this.k-this.v*this.c)*h;this.x+=this.v*h;}
    if(Math.abs(this.goal-this.x)<.001&&Math.abs(this.v)<.008){this.x=this.goal;this.v=0;this.draw(this.x,0);return;}
    this.draw(this.x,this.v);this.frame=requestAnimationFrame(this.step);
  };
}

// BEGIN AUTHORITATIVE COMPONENT
export class TideDepth extends TideElement{
  static observedAttributes=['label','value','max','disabled'];
  constructor(){super();const svg=instrument('<defs>'+water+alloy+
    '<linearGradient id="depthwater" x2="0" y2="1"><stop stop-color="#386976"/><stop offset="1" stop-color="#0d2939"/></linearGradient></defs>'+
    '<path d="M0 0h240v78H0z" fill="url(#depthwater)"/><path d="M0 51 28 46 53 56 79 52 101 61 127 56 153 65 179 61 210 71 240 66V78H0Z" fill="#365755"/>'+
    '<path d="M0 63 29 52 53 63 79 59 101 69 126 62 152 72 178 70 208 76H240V78H0Z" fill="#506760"/>'+
    '<path class="etch" d="M0 51 28 46 53 56 79 52 101 61 127 56 153 65 179 61 210 71 240 66M0 34h240m-240 16h240m-240 16h240"/>'+
    '<path d="M0 16q13-2 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" fill="none" stroke="#b9e2ca" stroke-width="1"/>'+
    '<path class="track-shadow" d="" fill="none" stroke="#051c29" stroke-width="2.2"/><path class="line" d="" fill="none" stroke="#f4ead0" stroke-width=".95"/><path class="trace" d="" fill="none" stroke="#87d5b8" stroke-dasharray="2 4" stroke-width=".85"/>'+
    '<g class="probe"><path d="M-11 0-5-5H7l6 5-6 5H-6Z" fill="url(#alloy)" stroke="#d1e2bd" stroke-width=".9"/><circle r="2" cx="6" fill="#eaf6bb"/><path d="m-8-2-5-4v11l5-3" fill="#9dc1aa"/></g><path d="M15 13V6h22v7" fill="url(#alloy)" stroke="#bdd8bf" stroke-width=".75"/>'+
    '<text x="42" y="11" class="paper">TOW PROFILE</text><text x="219" y="46" class="paper">01</text><text x="219" y="62" class="paper">02</text>','0 0 240 78');
  const r=this.mount(deckStyle+`
  label{display:flex;justify-content:space-between;gap:.65rem;align-items:center}
  output{color:var(--tg-accent,#99f0cf);font-variant-numeric:tabular-nums}
  input{width:100%;accent-color:var(--tg-accent,#99f0cf);margin:.05rem 0;min-height:1.75rem;display:block}
  `,'<label for="depth"><span></span><output id="meters" for="depth"></output></label>'+svg+'<input type="range" id="depth" min="0">');
  this.input=r.querySelector('input');this.name=r.querySelector('label span');this.readout=r.querySelector('output');
  this.sled=r.querySelector('.probe');this.cable=[r.querySelector('.line'),r.querySelector('.track-shadow')];this.trace=r.querySelector('.trace');
  this.winch=new Damped(this,(x,v)=>this.paint(x,v),122,15);this.paint(0,0);
  this.input.addEventListener('input',()=>{this.value=this.input.value;fire(this,'tg-input',{value:this.value});});
  this.input.addEventListener('change',()=>fire(this,'tg-change',{value:this.value}));}
  get max(){return Math.round(bound(this.getAttribute('max'),1,11000,1000))}
  get value(){return Math.round(bound(this.getAttribute('value'),0,this.max,0))}
  set value(v){this.setAttribute('value',String(bound(v,0,this.max)))}
  paint(raw,v){
    const x=bound(raw,0,1.04),px=n1(39+167*x),py=n1(28+33*x),sag=n1(7+10*x+4*bound(v,-2,2));
    const cable='M27 12C'+n1(30+x*77)+' '+n1(py+sag)+' '+n1(px-13)+' '+n1(py+sag*.28)+' '+n1(px-9)+' '+py;
    this.cable.forEach(el=>el.setAttribute('d',cable));
    this.sled.setAttribute('transform','translate('+px+' '+py+') rotate('+n1(bound(v*9,-18,18))+')');
    this.trace.setAttribute('d','M'+px+' '+n1(py+4)+'v'+n1(74-py-4));
  }
  update(){this.name.textContent=this.text('label','Contour depth');this.input.max=this.max;this.input.value=this.value;this.input.disabled=this.hasAttribute('disabled');this.input.setAttribute('aria-valuetext',this.value+' meters');this.readout.textContent=this.value+' m';this.winch.to(this.value/this.max);}
}
// END AUTHORITATIVE COMPONENT

export function registerTideDepth(registry=globalThis.customElements){if(registry&&!registry.get('tide-depth'))registry.define('tide-depth',TideDepth);}
registerTideDepth();
