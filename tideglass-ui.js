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
export function bound(value,min=0,max=100,fallback=min){
  const n=value===null||value===''?fallback:Number(value);
  return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
}
export class TideCurrent extends TideElement{
  static observedAttributes=['label','checked','disabled'];
  constructor(){super();this.b=this.mount(`
  button{width:100%;padding:.65rem .7rem .65rem 1rem;border-radius:64px;display:flex;align-items:center;justify-content:space-between;gap:1rem;text-align:left}
  .pool{width:3rem;height:1.65rem;border-radius:2rem;background:#102f37;position:relative;overflow:hidden;flex:none}
  .pool::before{content:'';width:1.1rem;height:1.1rem;position:absolute;left:.27rem;top:.26rem;border-radius:100%;background:#adcbc7;transition:transform .36s cubic-bezier(.2,.8,.2,1),background .22s}
  button[aria-checked=true] .pool{background:repeating-linear-gradient(155deg,#4d907d 0 3px,#236365 3px 8px)}
  button[aria-checked=true] .pool::before{background:#cbfba6;transform:translateX(1.38rem)}
  `,'<button type="button" role="switch"><span></span><i class="pool" aria-hidden="true"></i></button>').querySelector('button');
  this.b.addEventListener('click',()=>{this.checked=!this.checked;fire(this,'tg-change',{checked:this.checked});});}
  get checked(){return this.hasAttribute('checked')}
  set checked(v){this.toggleAttribute('checked',Boolean(v))}
  update(){this.b.firstElementChild.textContent=this.text('label','Current forecast');this.b.setAttribute('aria-checked',String(this.checked));this.b.disabled=this.hasAttribute('disabled');}
}
export class TideDepth extends TideElement{
  static observedAttributes=['label','value','max','disabled'];
  constructor(){super();const r=this.mount(`
  label{display:flex;justify-content:space-between;gap:1rem;align-items:center}output{color:var(--tg-accent,#99f0cf);font-variant-numeric:tabular-nums}
  .well{border-radius:.55rem;background:linear-gradient(180deg,#2d7777,#11303d 72%);height:1.05rem;margin:.65rem 0 .25rem;position:relative;overflow:hidden}
  .well:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(100deg,transparent 0 11px,#b5e8d180 11px 12px);}
  .column{height:100%;background:#9ef6ce91;width:var(--fill);transition:width .12s}
  input{width:100%;accent-color:var(--tg-accent,#99f0cf);margin:.2rem 0;min-height:1.55rem;display:block}
  `,'<label for="depth"><span></span><output id="meters" for="depth"></output></label><div class="well" aria-hidden="true"><div class="column"></div></div><input type="range" id="depth" min="0">');this.input=r.querySelector('input');this.name=r.querySelector('label span');this.readout=r.querySelector('output');
  this.input.addEventListener('input',()=>{this.value=this.input.value;fire(this,'tg-input',{value:this.value});});
  this.input.addEventListener('change',()=>fire(this,'tg-change',{value:this.value}));}
  get max(){return Math.round(bound(this.getAttribute('max'),1,11000,1000))}
  get value(){return Math.round(bound(this.getAttribute('value'),0,this.max,0))}
  set value(v){this.setAttribute('value',String(bound(v,0,this.max)))}
  update(){this.name.textContent=this.text('label','Contour depth');this.input.max=this.max;this.input.value=this.value;this.input.disabled=this.hasAttribute('disabled');this.input.setAttribute('aria-valuetext',this.value+' meters');this.readout.textContent=this.value+' m';this.style.setProperty('--fill',100*this.value/this.max+'%');}
}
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
  .return{opacity:0;fill:#e2ffd1;stroke:#2d6c67;stroke-width:1.1}
  .sonar[data-ping] .wave{animation:tide-wave 820ms cubic-bezier(.15,.5,.2,1) var(--delay,0ms) both}
  .sonar[data-ping] .return{animation:tide-return 700ms ease 390ms both}
  .sonar[data-ping] .cone{animation:tide-cone 620ms ease both}
  .sonar[data-charging] .cone{opacity:.24}
  button{width:100%;min-height:2.85rem;border-radius:.45rem;margin-top:.22rem;display:flex;justify-content:center;align-items:center;gap:.5rem;padding:.48rem .65rem;font-weight:680}
  .trigger{color:#cfffbb}.usage{margin:.48rem .12rem 0;min-height:1.4em;color:#deeee7;letter-spacing:0;font-size:.74rem;font-family:system-ui,sans-serif}
  .status{min-height:1.4em;display:block;margin:.45rem .12rem .1rem;color:var(--tg-muted,#b9d7d1)}
  @keyframes tide-wave{0%{transform:scale(.08);opacity:0}16%{opacity:calc(.8 * var(--power))}74%{opacity:.3}100%{transform:scale(1.28);opacity:0}}
  @keyframes tide-return{0%{opacity:0}24%,100%{opacity:1}}
  @keyframes tide-cone{0%,100%{opacity:.075}18%{opacity:calc(.26 * var(--power))}}
  @media(prefers-reduced-motion:reduce){.sonar[data-ping] .return{opacity:1}.sonar[data-ping] .wave{opacity:0}}
  `,'<div class="sonar"><div class="hud hint"><span>Live bearing</span><span class="bearing">000°</span></div><div class="scope" aria-hidden="true"><svg viewBox="0 0 240 112" xmlns="http://www.w3.org/2000/svg"><path class="grid" d="M120 13v92M19 100h202M41 76h158M59 51h122M82 31h76M55 100a65 65 0 0 1 130 0M29 100a91 91 0 0 1 182 0M82 100a38 38 0 0 1 76 0"/><path class="contours" d="M14 75c25-21 26-34 48-35 18-1 19 19 43 17s32-26 57-25 48 14 69 3M10 59c24-17 28-31 46-33 17-2 22 14 45 16s30-17 55-21c22-3 40 10 75-1M11 89c19-15 37-36 53-35 15 0 20 22 41 22 26 0 34-34 57-32 19 1 42 22 67 10"/><g class="aim"><path class="cone" d="M120 100 86 26a81 81 0 0 1 68 0z"/><path class="beam-edge" d="m120 100-34-74m34 74 34-74"/><path class="beam" d="M120 100V16"/><g><path class="wave" d="M83 36a74 74 0 0 1 74 0"/><path class="wave" d="M85 39a70 70 0 0 1 70 0"/><path class="wave" d="M88 45a64 64 0 0 1 64 0"/></g><g class="return"><circle cx="111" cy="39" r="3.1"/><circle cx="130" cy="48" r="1.9"/></g></g><circle class="probe" cx="120" cy="100" r="5"/><circle class="probe-core" cx="120" cy="100" r="1.5"/></svg></div><button type="button" aria-describedby="help"><span class="trigger" aria-hidden="true">◈</span><span class="name"></span></button><p class="usage" id="help">Sweep or tap to aim. Hold the button to build power. Arrow keys steer; Enter or Space sends a full pulse.</p><output class="hint status" role="status">Listening for a signal.</output></div>');
  this.b=r.querySelector('button');this.panel=r.querySelector('.sonar');this.scope=r.querySelector('.scope');this.status=r.querySelector('output');this.name=r.querySelector('.name');this.readout=r.querySelector('.bearing');this.count=0;this.bearing=0;this.press=null;
  this.scope.addEventListener('pointermove',e=>{if(!this.b.disabled&&e.pointerType!=='touch')this.steerAt(e);});
  this.scope.addEventListener('pointerdown',e=>{if(!this.b.disabled)this.steerAt(e);});
  this.b.addEventListener('pointerdown',e=>{if(e.button===0&&!this.b.disabled){this.press=performance.now();this.panel.toggleAttribute('data-charging',true);}});
  for(const type of ['pointercancel','pointerleave','blur'])this.b.addEventListener(type,()=>{this.press=null;this.panel.removeAttribute('data-charging');});
  this.b.addEventListener('keydown',e=>{const step=e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0;
    if(step||e.key==='Home'){e.preventDefault();this.setBearing(e.key==='Home'?0:this.bearing+step);this.status.textContent='Bearing '+this.formatBearing()+'.';}
  });
  this.b.addEventListener('click',e=>{const strength=e.detail===0||this.press===null?1:bound(.56+(performance.now()-this.press)/800,.56,1);
    this.press=null;this.panel.removeAttribute('data-charging');this.panel.style.setProperty('--power',strength);
    this.panel.removeAttribute('data-ping');void this.panel.offsetWidth;this.panel.toggleAttribute('data-ping',true);
    this.status.textContent='Ping '+(++this.count)+' sent · '+this.formatBearing()+' · '+Math.round(strength*100)+'% power';
    fire(this,'tg-ping',{count:this.count,bearing:(this.bearing+360)%360,strength});
  });}
  steerAt(e){const box=this.scope.getBoundingClientRect();if(box.width)this.setBearing(((e.clientX-box.left)/box.width-.5)*112);}
  setBearing(value){this.bearing=Math.round(bound(value,-56,56,0));this.panel.style.setProperty('--aim',this.bearing+'deg');this.readout.textContent=this.formatBearing();}
  formatBearing(){return String((this.bearing+360)%360).padStart(3,'0')+'°';}
  update(){this.name.textContent=this.text('label','Send sonar ping');this.b.disabled=this.hasAttribute('disabled');if(this.b.disabled){this.press=null;this.panel.removeAttribute('data-charging');}}
}

export class TideTrench extends TideElement{
  static observedAttributes=['label','open'];
  constructor(){super();const r=this.mount(`
  details{border:1px solid var(--tg-edge,#548a87);border-radius:12px;background:#102f37}
  summary{cursor:pointer;padding:.8rem;list-style:none;display:flex;align-items:center;gap:.7rem;border-radius:10px}
  summary::-webkit-details-marker{display:none}.angle{width:.57rem;height:.57rem;border:solid var(--tg-accent,#99f0cf);border-width:0 2px 2px 0;transform:rotate(-45deg);transition:transform .24s;flex:none}
  details[open] .angle{transform:rotate(45deg)}
  .interior{padding:.4rem .85rem .85rem 1.9rem;color:var(--tg-muted,#b9d7d1)}
  details[open] .interior{animation:unfold .3s cubic-bezier(.2,.8,.2,1) both}
  @keyframes unfold{from{opacity:0;transform:translateY(-7px);clip-path:inset(0 0 100% 0)}to{opacity:1;transform:none;clip-path:inset(0)}}
  `,'<details><summary><i class="angle" aria-hidden="true"></i><span></span></summary><div class="interior"><slot></slot></div></details>');this.detail=r.querySelector('details');this.name=r.querySelector('summary span');this.last=false;
  this.detail.addEventListener('toggle',()=>{if(this.last===this.detail.open)return;this.last=this.detail.open;this.open=this.last;fire(this,'tg-change',{open:this.last});});}
  get open(){return this.hasAttribute('open')}
  set open(v){this.toggleAttribute('open',Boolean(v))}
  update(){this.name.textContent=this.text('label','Open survey notes');this.last=this.open;this.detail.open=this.open;}
}
export class TideProgress extends TideElement{
  static observedAttributes=['label','value','max'];
  constructor(){super();const r=this.mount(`
  .label{display:flex;justify-content:space-between;gap:1rem;margin-bottom:.65rem}span:last-child{color:var(--tg-accent,#99f0cf);font-variant-numeric:tabular-nums}
  .chart{height:1.6rem;border:1px solid var(--tg-edge,#548a87);border-radius:.4rem;overflow:hidden;background:#15333e}
  .fill{width:var(--fill,0%);height:100%;transition:width .55s cubic-bezier(.2,.8,.2,1);background:repeating-linear-gradient(108deg,#8fd8c0 0 9px,#438984 9px 11px,#7dc9b5 11px 16px);box-shadow:inset -2px 0 #d8ffb8}
  `,'<div class="label" aria-hidden="true"><span></span><span></span></div><div class="chart" role="progressbar" aria-valuemin="0"><div class="fill"></div></div>');this.labels=r.querySelectorAll('span');this.bar=r.querySelector('[role=progressbar]');}
  get max(){return bound(this.getAttribute('max'),1,1000000,100)}
  get value(){return bound(this.getAttribute('value'),0,this.max,0)}
  set value(v){this.setAttribute('value',String(bound(v,0,this.max)))}
  update(){const label=this.text('label','Survey coverage'),percent=100*this.value/this.max;this.labels[0].textContent=label;this.labels[1].textContent=Math.round(percent)+'%';this.bar.setAttribute('aria-label',label);this.bar.setAttribute('aria-valuemax',this.max);this.bar.setAttribute('aria-valuenow',this.value);this.style.setProperty('--fill',percent+'%');}
}
export class TideBuoys extends TideElement{
  static observedAttributes=['value','label'];
  constructor(){super();const r=this.mount(`
  .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:.3rem;border:1px solid var(--tg-edge,#548a87);border-radius:.65rem;padding:.23rem;background:#102f37}
  button{position:relative;border-radius:.45rem;background:transparent;border:1px solid transparent;padding:.47rem .2rem;font-size:.84rem}
  button[aria-selected=true]{border-color:#6aa19a;background:#225251;color:#d7ffe6}
  button[aria-selected=true]:after{content:'';position:absolute;height:2px;left:25%;right:25%;bottom:.15rem;background:#b9f2b8;animation:anchor .25s ease both}
  [role=tabpanel]{min-height:3rem;padding:.65rem .18rem .2rem;color:var(--tg-muted,#b9d7d1);font-size:.94rem}
  @keyframes anchor{from{transform:scaleX(.1)}to{transform:scaleX(1)}}
  `,'<div class="tabs" role="tablist"><button type="button" role="tab" id="tab-shelf" aria-controls="panel-shelf">Shelf</button><button type="button" role="tab" id="tab-slope" aria-controls="panel-slope">Slope</button><button type="button" role="tab" id="tab-basin" aria-controls="panel-basin">Basin</button></div><div role="tabpanel" id="panel-shelf" aria-labelledby="tab-shelf" tabindex="0"><slot name="shelf">Shallow shelf markers.</slot></div><div role="tabpanel" id="panel-slope" aria-labelledby="tab-slope" tabindex="0"><slot name="slope">Steep slope markers.</slot></div><div role="tabpanel" id="panel-basin" aria-labelledby="tab-basin" tabindex="0"><slot name="basin">Deep basin markers.</slot></div>');this.tabs=[...r.querySelectorAll('button')];this.panels=[...r.querySelectorAll('[role=tabpanel]')];this.list=r.querySelector('[role=tablist]');
  this.tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>this.choose(i));tab.addEventListener('keydown',e=>{
    const next={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
    if(Number.isInteger(next)){e.preventDefault();this.choose(next);this.tabs[next].focus();}
  });});}
  get value(){const v=this.getAttribute('value');return ['shelf','slope','basin'].includes(v)?v:'shelf'}
  set value(v){this.setAttribute('value',String(v))}
  choose(i){const v=['shelf','slope','basin'][i];if(this.value!==v){this.value=v;fire(this,'tg-change',{value:v});}}
  update(){this.list.setAttribute('aria-label',this.text('label','Survey zones'));this.tabs.forEach((t,i)=>{const active=t.id==='tab-'+this.value;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;this.panels[i].hidden=!active;});}
}
export const components=Object.freeze({'tide-current':TideCurrent,'tide-depth':TideDepth,'tide-ping':TidePing,'tide-trench':TideTrench,'tide-progress':TideProgress,'tide-buoys':TideBuoys});
export function registerTideglass(registry=globalThis.customElements){if(!registry)return;for(const [name,ctor] of Object.entries(components))if(!registry.get(name))registry.define(name,ctor);}
registerTideglass();
