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
export class TidePing extends TideElement{
  static observedAttributes=['label','disabled'];
  constructor(){super();const r=this.mount(`
  .sonar{--aim:0deg;--power:1;position:relative;overflow:hidden;border:1px solid #5e8e86;border-radius:.8rem;background:radial-gradient(ellipse at 50% 93%,#26635f,#112f3c 57%,#0b2330);padding:.55rem .6rem 0}
  .hud{display:flex;justify-content:space-between;gap:.5rem;align-items:center;text-transform:uppercase;color:#cee7d4}
  .scope{position:relative;aspect-ratio:2.05;isolation:isolate;overflow:hidden;min-height:6.4rem;touch-action:pan-y}
  svg{display:block;width:100%;height:100%;overflow:visible}
  .grid{stroke:#8bd8bc;stroke-opacity:.24;fill:none;stroke-width:.6}
  .contours{fill:none;stroke:#80c2b5;stroke-opacity:.35;stroke-width:.9}
  .beam,.beam-edge{fill:none;stroke:#d3ffc4;stroke-width:.8;stroke-opacity:.7}
  .beam{stroke-dasharray:2 4}.beam-edge{stroke:#b6f1cd;stroke-opacity:.33}
  .aim{transform-origin:120px 100px;transform:rotate(var(--aim));transition:transform .21s cubic-bezier(.18,.85,.2,1)}
  .cone{fill:#a8f5c8;opacity:.075;transition:opacity .24s}
  .probe{fill:#cfffbb;stroke:#0c2c3a;stroke-width:2}.probe-core{fill:#efffe2}
  .wave{transform-origin:120px 100px;opacity:0;fill:none;stroke:#cdffc6;stroke-width:1.55;stroke-linecap:round;vector-effect:non-scaling-stroke}
  .wave:nth-child(2){--delay:96ms;stroke:#9feccf;stroke-width:1.15}.wave:nth-child(3){--delay:205ms;stroke:#6cccc1;stroke-width:1}
  
  .return{fill:none;stroke:#87ad9e;stroke-width:.6;opacity:.52}
  .return-origin{fill:#7ea99a}.return .echo{opacity:0}
  .return text{stroke:none;fill:#c4dfca;font:600 5.7px ui-monospace,monospace}
  .return[data-hit]{stroke:#dcfac4;opacity:1}.return[data-hit] .return-origin{fill:#e6fcbe}
  .return[data-hit] .echo{opacity:.8}
  .shore{fill:#8bcdb6;fill-opacity:.10;stroke:#a7d9b9;stroke-opacity:.38;stroke-width:.65}

  .sonar[data-ping] .wave{animation:tide-wave 820ms cubic-bezier(.15,.5,.2,1) var(--delay,0ms) both}
  .sonar[data-ping] .return[data-hit]{animation:tide-return 560ms ease var(--return-delay,330ms) both}
  .sonar[data-ping] .cone{animation:tide-cone 620ms ease both}
  .sonar[data-charging] .cone{opacity:.24}
  button{width:100%;min-height:2.85rem;border-radius:.45rem;margin-top:.22rem;display:flex;justify-content:center;align-items:center;gap:.5rem;padding:.48rem .65rem;font-weight:680}
  .trigger{color:#cfffbb}.usage{margin:.48rem .12rem 0;min-height:1.4em;color:#deeee7;letter-spacing:0;font-size:.74rem;font-family:system-ui,sans-serif}
  .status{min-height:1.4em;display:block;margin:.45rem .12rem .1rem;color:var(--tg-muted,#b9d7d1)}
  @keyframes tide-wave{0%{transform:scale(.08);opacity:0}16%{opacity:calc(.8 * var(--power))}74%{opacity:.3}100%{transform:scale(var(--sweep-range,1.28));opacity:0}}
  @keyframes tide-return{0%{opacity:.43}23%,100%{opacity:1}}
  @keyframes tide-cone{0%,100%{opacity:.075}18%{opacity:calc(.26 * var(--power))}}
  @media(prefers-reduced-motion:reduce){.sonar[data-ping] .return[data-hit]{opacity:1}.sonar[data-ping] .wave{opacity:0}}
  `,'<div class="sonar"><div class="hud hint"><span>Live bearing</span><span class="bearing">000°</span></div><div class="scope" aria-hidden="true"><svg viewBox="0 0 240 112" xmlns="http://www.w3.org/2000/svg"><path class="grid" d="M120 13v92M19 100h202M41 76h158M59 51h122M82 31h76M55 100a65 65 0 0 1 130 0M29 100a91 91 0 0 1 182 0M82 100a38 38 0 0 1 76 0"/><path class="shore" d="M0 0h78c-6 9-26 10-37 18C30 26 35 35 15 38L0 35Zm240 54c-21 5-32-6-40 0-7 5-4 15-18 17 10 9 29 8 58 16Z"/><path class="contours" d="M14 75c25-21 26-34 48-35 18-1 19 19 43 17s32-26 57-25 48 14 69 3M10 59c24-17 28-31 46-33 17-2 22 14 45 16s30-17 55-21c22-3 40 10 75-1M11 89c19-15 37-36 53-35 15 0 20 22 41 22 26 0 34-34 57-32 19 1 42 22 67 10"/><g class="aim"><path class="cone" d="M120 100 86 26a81 81 0 0 1 68 0z"/><path class="beam-edge" d="m120 100-34-74m34 74 34-74"/><path class="beam" d="M120 100V16"/><g><path class="wave" d="M83 36a74 74 0 0 1 74 0"/><path class="wave" d="M85 39a70 70 0 0 1 70 0"/><path class="wave" d="M88 45a64 64 0 0 1 64 0"/></g></g><g class="contacts"><g class="return" data-contact="wrack" transform="translate(88.7 67.6)"><circle class="return-origin" r="2.3"/><circle class="echo" r="5"/><path d="M-8 0h3m10 0h3M0-8v3m0 10v3"/><text x="8" y="-4">03</text></g><g class="return" data-contact="basalt" transform="translate(95.6 24.9)"><circle class="return-origin" r="2.3"/><circle class="echo" r="5"/><path d="M-8 0h3m10 0h3M0-8v3m0 10v3"/><text x="8" y="-4">08</text></g><g class="return" data-contact="sill" transform="translate(120.0 36.0)"><circle class="return-origin" r="2.3"/><circle class="echo" r="5"/><path d="M-8 0h3m10 0h3M0-8v3m0 10v3"/><text x="8" y="-4">11</text></g><g class="return" data-contact="float" transform="translate(142.2 56.3)"><circle class="return-origin" r="2.3"/><circle class="echo" r="5"/><path d="M-8 0h3m10 0h3M0-8v3m0 10v3"/><text x="8" y="-4">17</text></g><g class="return" data-contact="hull" transform="translate(180.0 35.6)"><circle class="return-origin" r="2.3"/><circle class="echo" r="5"/><path d="M-8 0h3m10 0h3M0-8v3m0 10v3"/><text x="8" y="-4">21</text></g></g><circle class="probe" cx="120" cy="100" r="5"/><circle class="probe-core" cx="120" cy="100" r="1.5"/></svg></div><button type="button" aria-describedby="help"><span class="trigger" aria-hidden="true">◈</span><span class="name"></span></button><p class="usage" id="help">Sweep or tap to aim. Hold the button to build power. Arrow keys steer; Enter or Space sends a full pulse.</p><output class="hint status" role="status">Listening for a signal.</output></div>');
  this.b=r.querySelector('button');this.panel=r.querySelector('.sonar');this.scope=r.querySelector('.scope');this.status=r.querySelector('output');this.name=r.querySelector('.name');this.readout=r.querySelector('.bearing');this.count=0;this.bearing=0;this.press=null;this.contacts=[...r.querySelectorAll('.return')];
  this.scope.addEventListener('pointermove',e=>{if(!this.b.disabled&&e.pointerType!=='touch')this.steerAt(e);});
  this.scope.addEventListener('pointerdown',e=>{if(!this.b.disabled)this.steerAt(e);});
  this.b.addEventListener('pointerdown',e=>{if(e.button===0&&!this.b.disabled){this.press=performance.now();this.panel.toggleAttribute('data-charging',true);}});
  for(const type of ['pointercancel','pointerleave','blur'])this.b.addEventListener(type,()=>{this.press=null;this.panel.removeAttribute('data-charging');});
  this.b.addEventListener('keydown',e=>{const step=e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0;
    if(step||e.key==='Home'){e.preventDefault();this.setBearing(e.key==='Home'?0:this.bearing+step);this.status.textContent='Bearing '+this.formatBearing()+'.';}
  });
  this.b.addEventListener('click',e=>{const strength=e.detail===0||this.press===null?1:bound(.56+(performance.now()-this.press)/800,.56,1);
    this.press=null;this.panel.removeAttribute('data-charging');this.panel.style.setProperty('--power',strength);this.panel.style.setProperty('--sweep-range',String(.65+.66*strength));
    const returns=this.locate(strength);
    this.panel.removeAttribute('data-ping');void this.panel.offsetWidth;this.panel.toggleAttribute('data-ping',true);
    this.status.textContent='Ping '+(++this.count)+' sent · '+this.formatBearing()+' · '+Math.round(strength*100)+'% power · '+returns.length+' '+(returns.length===1?'return':'returns');
    fire(this,'tg-ping',{count:this.count,bearing:(this.bearing+360)%360,strength,returns});
  });}
  locate(power){
    const targets=[["wrack",-44,45,"03"],["basalt",-18,79,"08"],["sill",0,64,"11"],["float",27,49,"17"],["hull",43,88,"21"]];const reach=45+power*48,tolerance=14+power*6;
    const hits=[];
    this.contacts.forEach((node,i)=>{const [id,bearing,range]=targets[i];const hit=range<=reach&&Math.abs(this.bearing-bearing)<=tolerance;
      node.toggleAttribute('data-hit',hit);node.style.setProperty('--return-delay',Math.round(80+range*4)+'ms');if(hit)hits.push(id);
    });return hits;
  }
  steerAt(e){const box=this.scope.getBoundingClientRect();if(box.width)this.setBearing(((e.clientX-box.left)/box.width-.5)*112);}
  setBearing(value){this.bearing=Math.round(bound(value,-56,56,0));this.panel.style.setProperty('--aim',this.bearing+'deg');this.readout.textContent=this.formatBearing();}
  formatBearing(){return String((this.bearing+360)%360).padStart(3,'0')+'°';}
  update(){this.name.textContent=this.text('label','Send sonar ping');this.b.disabled=this.hasAttribute('disabled');if(this.b.disabled){this.press=null;this.panel.removeAttribute('data-charging');}}
}
// END AUTHORITATIVE COMPONENT

export function registerTidePing(registry=globalThis.customElements){if(registry&&!registry.get('tide-ping'))registry.define('tide-ping',TidePing);}
registerTidePing();
