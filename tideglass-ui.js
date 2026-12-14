// Bundled from the six component files. Rebuild with npm run build:components.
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

export const components=Object.freeze({'tide-current':TideCurrent,'tide-depth':TideDepth,'tide-ping':TidePing,'tide-trench':TideTrench,'tide-progress':TideProgress,'tide-buoys':TideBuoys});
export function registerTideglass(registry=globalThis.customElements){if(!registry)return;for(const [name,ctor] of Object.entries(components))if(!registry.get(name))registry.define(name,ctor);}
registerTideglass();
