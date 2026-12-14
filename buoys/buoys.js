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
export class TideBuoys extends TideElement{
  static observedAttributes=['value','label'];
  constructor(){super();const glass=instrument('<defs>'+alloy+water+'<linearGradient id="shelfsea" x2="0" y2="1"><stop stop-color="#385d69"/><stop offset=".59" stop-color="#1c5360"/><stop offset="1" stop-color="#123442"/></linearGradient></defs>'+
    '<path d="M0 0h240v83H0z" fill="url(#shelfsea)"/><path d="M0 53C37 35 59 68 103 58s57-2 82 8 37 6 55 12V83H0z" fill="#4b6861"/><path d="M0 65C39 47 62 78 96 69s71 3 92 10l52 3v1H0z" fill="#6a7f71"/>'+
    '<path class="swell" fill="none" stroke="#b5dbbe" stroke-width="1.15"/><path class="slipstream" fill="none" stroke="#8bc1b8" stroke-width=".65" opacity=".57"/>'+
    [38,118,197].map((x,i)=>'<g class="marker"><path class="mooring" fill="none" stroke="#cee0c1" opacity=".6" stroke-width=".8" stroke-dasharray="2 2"/><g class="body"><ellipse cy="2" rx="15" ry="4" fill="#0c2a37" opacity=".58"/><path d="M-10 0-7-6H8l4 6-3 3H-7Z" fill="url(#alloy)" stroke="#c9dcc2" stroke-width=".85"/><path d="M-3-6V-19h5v13Z" fill="#97b6a1" stroke="#d4e1c0" stroke-width=".7"/><path d="M1-18 8-16 1-13Z" fill="'+['#c8eaae','#e9d1a2','#a4dfd3'][i]+'"/><circle class="marker-light" cx="0" cy="-20" r="2" fill="#efffd1" opacity=".25"/></g></g>').join('')+
    '<text class="paper" x="8" y="10">MOORING LINE</text><text class="paper" x="194" y="10">A / C</text>','0 0 240 83');
  const r=this.mount(deckStyle+`
  .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:.3rem;border:1px solid var(--tg-edge,#548a87);border-radius:.5rem;padding:.23rem;background:#102f37}
  button{position:relative;border-radius:.35rem;background:transparent;border:1px solid transparent;padding:.54rem .2rem;font-size:.84rem;min-height:2.55rem}
  button[aria-selected=true]{border-color:#8aae98;background:#275855;color:#e4ffe7}
  button[aria-selected=true]:after{content:'';position:absolute;height:2px;left:25%;right:25%;bottom:.15rem;background:#b9f2b8;animation:anchor .25s ease both}
  [role=tabpanel]{min-height:2.75rem;padding:.55rem .18rem .12rem;color:var(--tg-muted,#b9d7d1);font-size:.92rem}
  @keyframes anchor{from{transform:scaleX(.1)}to{transform:scaleX(1)}}
  `,glass+'<div class="tabs" role="tablist"><button type="button" role="tab" id="tab-shelf" aria-controls="panel-shelf">Shelf</button><button type="button" role="tab" id="tab-slope" aria-controls="panel-slope">Slope</button><button type="button" role="tab" id="tab-basin" aria-controls="panel-basin">Basin</button></div><div role="tabpanel" id="panel-shelf" aria-labelledby="tab-shelf" tabindex="0"><slot name="shelf">Shallow shelf markers.</slot></div><div role="tabpanel" id="panel-slope" aria-labelledby="tab-slope" tabindex="0"><slot name="slope">Steep slope markers.</slot></div><div role="tabpanel" id="panel-basin" aria-labelledby="tab-basin" tabindex="0"><slot name="basin">Deep basin markers.</slot></div>');
  this.tabs=[...r.querySelectorAll('button')];this.panels=[...r.querySelectorAll('[role=tabpanel]')];this.list=r.querySelector('[role=tablist]');this.marker=[...r.querySelectorAll('.marker')];this.swell=r.querySelector('.swell');this.slip=r.querySelector('.slipstream');
  this.mooring=new Damped(this,(x,v)=>this.paint(x,v),95,10.5);this.paint(0,0);
  this.tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>this.choose(i));tab.addEventListener('keydown',e=>{
    const next={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
    if(Number.isInteger(next)){e.preventDefault();this.choose(next);this.tabs[next].focus();}
  });});}
  get value(){const v=this.getAttribute('value');return ['shelf','slope','basin'].includes(v)?v:'shelf'}
  set value(v){this.setAttribute('value',String(v))}
  choose(i){const v=['shelf','slope','basin'][i];if(this.value!==v){this.value=v;fire(this,'tg-change',{value:v});}}
  paint(x,v){
    const dist=bound(v,-7,7),w=n1(9*x),curl=n1(dist*.74);
    this.swell.setAttribute('d','M0 42 Q'+n1(25+w)+' '+n1(39-curl)+' 71 42T151 42T240 '+n1(44+curl/3));
    this.slip.setAttribute('d','M0 50 Q'+n1(38+w)+' '+n1(46+curl)+' 78 50T154 51T240 51');
    const active=['shelf','slope','basin'].indexOf(this.value);
    this.marker.forEach((mark,i)=>{const home=[38,118,197][i],near=Math.max(0,1-Math.abs(x-i)),dx=n1(dist*(i===active?.9:.4)),height=n1(42-near*3.5+Math.sin((i+x)*1.4)*dist*.38),angle=n1(bound(dist*(i===active?4:2),-16,16));mark.querySelector('.body').setAttribute('transform','translate('+n1(home+dx)+' '+height+') rotate('+angle+')');mark.querySelector('.mooring').setAttribute('d','M'+home+' '+(61+i*6)+'Q'+n1(home+dx+3)+' '+n1(height+12)+' '+n1(home+dx)+' '+height);mark.querySelector('.marker-light').setAttribute('opacity',i===active?'1':'.25');});
  }
  update(){this.list.setAttribute('aria-label',this.text('label','Survey zones'));const index=['shelf','slope','basin'].indexOf(this.value);this.tabs.forEach((t,i)=>{const active=i===index;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;this.panels[i].hidden=!active;});this.mooring.to(index);}
}
// END AUTHORITATIVE COMPONENT

export function registerTideBuoys(registry=globalThis.customElements){if(registry&&!registry.get('tide-buoys'))registry.define('tide-buoys',TideBuoys);}
registerTideBuoys();
