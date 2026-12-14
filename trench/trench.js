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
export class TideTrench extends TideElement{
  static observedAttributes=['label','open'];
  constructor(){super();const svg=instrument('<defs>'+alloy+'<clipPath id="trench-slot"><path d="M10 13h220v41H10z"/></clipPath></defs><path d="M0 0h240v68H0z" fill="#0a2531"/><path d="M7 10h226v48H7z" fill="url(#alloy)"/>'+
    '<g clip-path="url(#trench-slot)"><path d="M10 13h220v41H10z" fill="#183845"/><path d="m8 21 30-6 39 13 33-6 37 10 34-12 59 4v34H8z" fill="#497068"/><path d="M8 38 37 29l39 9 34 3 35 6 36-13 59-1v28H8z" fill="#799783"/><path d="M8 48 37 39l41 8 31 4 39 3 33-11 59-2v22H8z" fill="#283f4a"/><path d="M16 28q27-10 51 1l17 8m65 8 22-10 50-3" fill="none" stroke="#c5dbc3" stroke-width=".7"/>'+
    '<g class="shutter-left"><path d="M10 13h78l32 20-32 21H10Z" fill="url(#alloy)" stroke="#c2d7bf"/><path class="etch" d="M18 19h64l25 14-24 15H18M20 25h41m-41 6h45m-45 6h45m-45 6h41"/><circle cx="99" cy="33" r="3" fill="#b8daa7"/></g>'+
    '<g class="shutter-right"><path d="M230 13h-78l-32 20 32 21h78Z" fill="url(#alloy)" stroke="#c2d7bf"/><path class="etch" d="M222 19h-64l-25 14 24 15h65m-2-23h-41m41 6h-45m45 6h-45m45 6h-41"/><circle cx="141" cy="33" r="3" fill="#b8daa7"/></g></g>'+
    '<path class="metal-edge" d="M7 10h226V58H7z"/><text class="paper" x="11" y="65">HATCH 04</text><text class="paper" x="189" y="65">STRATA</text>','0 0 240 68');
  const r=this.mount(deckStyle+`
  details{border:1px solid var(--tg-edge,#548a87);border-radius:.48rem;background:#102f37}
  summary{cursor:pointer;padding:.68rem .75rem;list-style:none;display:flex;align-items:center;gap:.65rem;border-radius:.45rem;min-height:2.85rem}
  summary::-webkit-details-marker{display:none}.angle{width:.56rem;height:.56rem;border:solid var(--tg-accent,#99f0cf);border-width:0 2px 2px 0;transform:rotate(-45deg);transition:transform .24s;flex:none}
  details[open] .angle{transform:rotate(45deg)}
  .interior{padding:.28rem .75rem .72rem 1.65rem;color:var(--tg-muted,#b9d7d1)}
  details[open] .interior{animation:unfold .36s cubic-bezier(.2,.8,.2,1) both}
  @keyframes unfold{from{opacity:0;transform:translateY(-5px);clip-path:inset(0 0 100% 0)}to{opacity:1;transform:none;clip-path:inset(0)}}
  `,svg+'<details><summary><i class="angle" aria-hidden="true"></i><span></span></summary><div class="interior"><slot></slot></div></details>');
  this.detail=r.querySelector('details');this.name=r.querySelector('summary span');this.left=r.querySelector('.shutter-left');this.right=r.querySelector('.shutter-right');this.last=false;
  this.hatch=new Damped(this,(x)=>{this.left.setAttribute('transform','translate('+n1(-64*x)+' 0)');this.right.setAttribute('transform','translate('+n1(64*x)+' 0)');},160,22);
  this.detail.addEventListener('toggle',()=>{if(this.last===this.detail.open)return;this.last=this.detail.open;this.open=this.last;fire(this,'tg-change',{open:this.last});});}
  get open(){return this.hasAttribute('open')}
  set open(v){this.toggleAttribute('open',Boolean(v))}
  update(){this.name.textContent=this.text('label','Open survey notes');this.last=this.open;this.detail.open=this.open;this.hatch.to(this.open?1:0);}
}
// END AUTHORITATIVE COMPONENT

export function registerTideTrench(registry=globalThis.customElements){if(registry&&!registry.get('tide-trench'))registry.define('tide-trench',TideTrench);}
registerTideTrench();
