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
export class TideProgress extends TideElement{
  static observedAttributes=['label','value','max'];
  constructor(){super();const ticks=Array.from({length:19},(_,i)=>'<path d="M'+(18+11*i)+' 52v'+(i%5===0?8:4)+'"/>').join('');
  const svg=instrument('<defs>'+alloy+water+'<clipPath id="reservoir"><rect x="12" y="20" width="216" height="27" rx="4"/></clipPath></defs><path d="M0 0h240v69H0z" fill="#0a2531"/><rect x="7" y="15" width="226" height="37" rx="6" fill="url(#alloy)" stroke="#a9c4ae" stroke-width=".9"/><rect x="12" y="20" width="216" height="27" rx="4" fill="#14333e"/>'+
    '<g clip-path="url(#reservoir)"><path d="M12 29h216m-216 9h216" stroke="#52837c" stroke-width=".65" stroke-dasharray="2 3"/><path class="trough-volume" fill="url(#liquid)" d="M12 28v21H12z"/><path class="undertow" fill="none" stroke="#56a1a4" stroke-width="2.15" opacity=".8"/><path class="meniscus" fill="none" stroke="#ddf2bb" stroke-width="1.35"/><path class="silt" fill="none" stroke="#98cabc" stroke-width=".55" opacity=".7"/></g>'+
    '<rect x="12" y="20" width="216" height="27" rx="4" fill="none" stroke="#c5dec0" stroke-opacity=".56"/><g class="etch">'+ticks+'</g><text class="paper" x="13" y="12">SURVEY ACCUMULATOR</text><text class="paper" x="205" y="12">VOL.</text><text class="paper" x="13" y="66">0</text><text class="paper" x="205" y="66">100%</text>','0 0 240 69');
  const r=this.mount(deckStyle+`.label{display:flex;justify-content:space-between;gap:.65rem;margin-bottom:.55rem}.label span:last-child{color:var(--tg-accent,#99f0cf);font-variant-numeric:tabular-nums}`,'<div class="label" aria-hidden="true"><span></span><span></span></div><div class="chart" role="progressbar" aria-valuemin="0">'+svg+'</div>');
  this.labels=r.querySelectorAll('span');this.bar=r.querySelector('[role=progressbar]');this.volume=r.querySelector('.trough-volume');this.foam=r.querySelector('.meniscus');this.undertow=r.querySelector('.undertow');this.silt=r.querySelector('.silt');
  this.wave=new Damped(this,(x,v)=>this.paint(x,v),91,12);this.paint(0,0);}
  get max(){return bound(this.getAttribute('max'),1,1000000,100)}
  get value(){return bound(this.getAttribute('value'),0,this.max,0)}
  set value(v){this.setAttribute('value',String(bound(v,0,this.max)))}
  paint(q,v){
    const x=n1(12+216*bound(q,0,1)),curl=n1(bound(v*8,-14,14));
    const density=n1(25+Math.min(x-12,26)*.18);
    const surf='M12 31 Q'+n1(12+(x-12)*.44)+' '+n1(31-curl*.57)+' '+n1(Math.max(12,x-9))+' '+n1(30-curl*.38)+'Q'+n1(Math.max(12,x-3))+' '+n1(density-curl*.6)+' '+x+' '+n1(30-curl*.38);
    this.volume.setAttribute('d',surf+'V48H12Z');
    this.foam.setAttribute('d',surf+'V47');
    this.undertow.setAttribute('d','M12 39 Q'+n1((12+x)*.5)+' '+n1(42-curl*.52)+' '+x+' 38');
    this.silt.setAttribute('d','M12 44 Q'+n1((12+x)*.5)+' '+n1(46+curl*.2)+' '+x+' 43');
  }
  update(){const label=this.text('label','Survey coverage'),q=this.value/this.max;this.labels[0].textContent=label;this.labels[1].textContent=Math.round(q*100)+'%';this.bar.setAttribute('aria-label',label);this.bar.setAttribute('aria-valuemax',this.max);this.bar.setAttribute('aria-valuenow',this.value);this.wave.to(q);}
}
// END AUTHORITATIVE COMPONENT

export function registerTideProgress(registry=globalThis.customElements){if(registry&&!registry.get('tide-progress'))registry.define('tide-progress',TideProgress);}
registerTideProgress();
