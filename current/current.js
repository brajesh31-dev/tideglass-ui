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
export class TideCurrent extends TideElement{
  static observedAttributes=['label','checked','disabled'];
  constructor(){super();const svg=instrument('<defs>'+alloy+water+'<clipPath id="race"><path d="M12 22h216v29H12z"/></clipPath></defs>'+
    '<path d="M0 0H240V72H0z" fill="#0a2531"/><path d="M9 17h222v39H9z" fill="url(#alloy)"/><path class="cut" d="M12 22h216v29H12z"/>'+
    '<g clip-path="url(#race)"><path class="flood" fill="url(#liquid)"/><path class="wake" fill="none" stroke="#d3f5c3" stroke-width="1.2"/><path class="wake under" fill="none" stroke="#a4d9c3" stroke-width=".55" opacity=".68"/><path class="wall" fill="none" stroke="#d7e8cb" stroke-opacity=".42" d="M19 44h200"/></g>'+
    '<path class="struct" d="M109 15h22v40h-4V21h-14v34h-4z"/><g class="gate"><path d="M114 24h12v31h-12z" fill="url(#alloy)" stroke="#cbdec1" stroke-width=".8"/><path class="etch" d="M116 28v20m4-20v20m4-20v20"/><path d="M116 22h8v4h-8z" fill="#c7e7ae"/></g>'+
    '<path class="metal-edge" d="M9 17h222m-222 39h222"/><text class="paper" x="13" y="12">INLET</text><text class="paper" x="198" y="12">OUTFALL</text><text class="paper" x="100" y="65">SLUICE 01</text>');
  const r=this.mount(deckStyle+`
  button{width:100%;padding:.58rem .7rem .58rem .85rem;border-radius:.48rem;display:flex;align-items:center;justify-content:space-between;gap:.5rem;text-align:left;min-height:2.9rem}
  .state{color:#cfe3ca;border:1px solid #739985;padding:.13rem .32rem;border-radius:.2rem;font:700 .68rem ui-monospace,monospace}
  button[aria-checked=true] .state{color:#132a30;background:#c8efad;border-color:#c8efad}
  `,'<button type="button" role="switch"><span class="name"></span><span class="state" aria-hidden="true"></span></button>'+svg);
  this.b=r.querySelector('button');this.name=r.querySelector('.name');this.state=r.querySelector('.state');
  this.gate=r.querySelector('.gate');this.current=r.querySelector('.flood');this.wake=[...r.querySelectorAll('.wake')];
  this.motor=new Damped(this,(x,v)=>this.paint(x,v),178,20);this.paint(0,0);
  this.b.addEventListener('click',()=>{this.checked=!this.checked;fire(this,'tg-change',{checked:this.checked});});}
  get checked(){return this.hasAttribute('checked')}
  set checked(v){this.toggleAttribute('checked',Boolean(v))}
  paint(x,v){
    const q=bound(x,0,1),k=bound(v,-6,6);
    this.gate.setAttribute('transform','translate(0 '+n1(-23*x)+')');
    const crest='M13 31Q56 '+n1(32-k*.54)+' 104 32T123 '+n1(46-q*15)+'Q168 '+n1(48-q*16+k*.8)+' 227 '+n1(47-q*13);
    this.current.setAttribute('d',crest+'V51H13Z');
    this.wake[0].setAttribute('d',crest);
    this.wake[1].setAttribute('d',crest);this.wake[1].setAttribute('transform','translate(0 6)');
  }
  update(){this.name.textContent=this.text('label','Current forecast');this.state.textContent=this.checked?'OPEN':'CLOSED';this.b.setAttribute('aria-checked',String(this.checked));this.b.disabled=this.hasAttribute('disabled');this.motor.to(this.checked?1:0);}
}
// END AUTHORITATIVE COMPONENT

export function registerTideCurrent(registry=globalThis.customElements){if(registry&&!registry.get('tide-current'))registry.define('tide-current',TideCurrent);}
registerTideCurrent();
