import './tideglass-ui.js';
const current=document.querySelector('#current');
current.addEventListener('tg-change',({detail:{checked}})=>{document.querySelector('.chart-map').classList.toggle('current',checked);document.querySelector('#current-caption').textContent='Current overlay '+(checked?'on':'off');});
const gauge=document.querySelector('#progress');
const status=document.querySelector('#progress-status');
function coverage(value){gauge.value=value;status.textContent='Coverage '+gauge.value+' percent.';show('coverage',gauge.value+'%');}
document.querySelector('#sample').addEventListener('click',()=>coverage(gauge.value+8));
document.querySelector('#reset').addEventListener('click',()=>coverage(0));

const chart=document.querySelector('.chart-map');
const show=(id,value)=>{const cell=document.querySelector('#deck-'+id);if(cell)cell.textContent=value;};
current.addEventListener('tg-change',e=>show('current',e.detail.checked?'Open':'Closed'));
document.querySelector('tide-depth').addEventListener('tg-input',e=>show('depth',e.detail.value+' m'));
document.querySelector('tide-buoys').addEventListener('tg-change',e=>{const text=e.detail.value;chart.dataset.zone=text;show('zone',text[0].toUpperCase()+text.slice(1));});
document.querySelector('tide-ping').addEventListener('tg-ping',e=>{const count=e.detail.returns.length;show('echo',count+' '+(count===1?'contact':'contacts'));});
