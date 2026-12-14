import './tideglass-ui.js';
const current=document.querySelector('#current');
current.addEventListener('tg-change',({detail:{checked}})=>{document.querySelector('.chart-map').classList.toggle('current',checked);document.querySelector('#current-caption').textContent='Current overlay '+(checked?'on':'off');});
const gauge=document.querySelector('#progress');
const status=document.querySelector('#progress-status');
function coverage(value){gauge.value=value;status.textContent='Coverage '+gauge.value+' percent.';}
document.querySelector('#sample').addEventListener('click',()=>coverage(gauge.value+8));
document.querySelector('#reset').addEventListener('click',()=>coverage(0));
