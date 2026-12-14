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
  button{position:relative;isolation:isolate;width:100%;min-height:3.2rem;border-radius:13px;overflow:hidden;display:flex;justify-content:center;align-items:center;gap:.7rem;padding:.64rem .85rem}
  .pin{width:.75rem;height:.75rem;border:2px solid currentColor;border-radius:50%;position:relative;flex:none}
  .rings{display:none;position:absolute;inset:0;z-index:-1;pointer-events:none;place-items:center}.rings i{position:absolute;border:1px solid #a7f5d4;width:1.1rem;aspect-ratio:1;border-radius:50%;opacity:0}
  .ping .rings{display:grid}.ping .rings i{animation:echo .72s ease-out both}.ping .rings i:nth-child(2){animation-delay:.10s}.ping .rings i:nth-child(3){animation-delay:.20s}
  @keyframes echo{10%{opacity:.9}100%{transform:scale(13);opacity:0}}
  output{display:block;margin-top:.6rem;min-height:1.1rem}
  `,'<button type="button"><span class="rings" aria-hidden="true"><i></i><i></i><i></i></span><span class="pin" aria-hidden="true"></span><span class="name"></span></button><output class="hint" role="status"></output>');this.b=r.querySelector('button');this.status=r.querySelector('output');this.name=r.querySelector('.name');this.count=0;
  this.b.addEventListener('click',()=>{this.b.classList.remove('ping');void this.b.offsetWidth;this.b.classList.add('ping');this.status.textContent='Sonar ping '+(++this.count)+' sent.';fire(this,'tg-ping',{count:this.count});});}
  update(){this.name.textContent=this.text('label','Send sonar ping');this.b.disabled=this.hasAttribute('disabled');}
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
