"use strict";
function calcular(d){
const keys=['volume','esperaAntes','esperaDepois','pedidosAntes','pedidosDepois','tempoAntes','tempoDepois'];
if(keys.some(k=>!Number.isFinite(d[k])||d[k]<0)||!Number.isInteger(d.volume)||d.volume<1||!Number.isInteger(d.pedidosAntes)||!Number.isInteger(d.pedidosDepois)||d.pedidosAntes>d.volume||d.pedidosDepois>d.volume)throw new Error('Use valores válidos: pedidos inteiros, volume positivo e retrabalho até o volume total.');
const espera=(d.esperaAntes-d.esperaDepois)*d.volume,esforco=d.pedidosAntes*d.tempoAntes-d.pedidosDepois*d.tempoDepois;
if(!Number.isFinite(espera)||!Number.isFinite(esforco))throw new Error('Valores excedem a capacidade de cálculo. Reduza a escala das entradas.');
return {espera,esforco};}
if(typeof module!=='undefined')module.exports={calcular};
if(typeof document!=='undefined'){
const checklist=document.getElementById('checklist'),checkOutput=document.getElementById('checklist-resultado');
const categories=['Espera', 'Transporte', 'Movimentação', 'Estoque', 'Superprodução', 'Processamento excessivo', 'Defeitos', 'Talento não aproveitado'];
const actions=['Observe início, fim e motivo da fila.','Mapeie transferências e preserve controles necessários.','Observe acessos e deslocamentos do executor.','Examine o acúmulo e sua idade antes de ajustar a entrada.','Confirme destinatário e momento de uso.','Identifique o requisito de cada etapa antes de simplificar.','Registre a falha e investigue sua origem.','Inclua executores na observação e dê retorno às sugestões.'];
checklist.addEventListener('submit',e=>{e.preventDefault();const selected=Array.from(checklist.querySelectorAll('input:checked'));checkOutput.textContent=selected.length?selected.map(el=>categories[Number(el.value)]+': '+actions[Number(el.value)]).join('\n')+'\nRegistre evidência, impacto e risco. Evite dupla contagem; teste antes de padronizar.':'Nenhum sinal selecionado. Isso não comprova ausência de desperdícios; observe o fluxo.';});
checklist.addEventListener('reset',()=>{checkOutput.textContent='Selecione os sinais observados.';});
const form=document.getElementById('calculadora'),output=document.getElementById('ganho-resultado');
form.addEventListener('input',()=>{output.textContent='Entradas alteradas. Calcule novamente para atualizar o cenário.';});
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;try{const d={};form.querySelectorAll('input').forEach(el=>{d[el.id]=el.valueAsNumber;});const r=calcular(d),fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2});output.textContent='Período: '+document.getElementById('periodo').value+'\nEspera acumulada potencialmente evitada: '+fmt(r.espera)+' minutos de pedidos.\nEsforço ativo potencialmente evitado: '+fmt(r.esforco)+' minutos de trabalho.\nValores negativos indicam aumento da perda. Espera e esforço não devem ser somados. Espera acumulada não representa duração de calendário ou capacidade de pessoal. Não representa economia financeira; valide dados e hipótese em piloto.';}catch(error){output.textContent=error.message;}});
form.addEventListener('reset',()=>{output.textContent='Informe todos os campos para calcular.';});

let delivered=false;const sticky=document.getElementById('sticky-connect');function updateSticky(){sticky.hidden=!(delivered&&window.scrollY>180);}function showInvitation(){delivered=true;document.getElementById('result-invitation').hidden=false;document.querySelector('[data-author-link]').hidden=false;document.getElementById('author-hint').hidden=true;updateSticky();}function hideInvitation(){delivered=false;document.getElementById('result-invitation').hidden=true;document.querySelector('[data-author-link]').hidden=true;document.getElementById('author-hint').hidden=false;updateSticky();}window.addEventListener('scroll',updateSticky,{passive:true});

const metrics=document.getElementById('metrics');
form.addEventListener('submit',()=>{if(!form.reportValidity())return;try{const d={};form.querySelectorAll('input').forEach(el=>d[el.id]=el.valueAsNumber);const r=calcular(d);metrics.replaceChildren();[['Espera acumulada potencialmente evitada',r.espera,'minutos de pedidos','('+d.esperaAntes+' − '+d.esperaDepois+') × '+d.volume],['Esforço ativo potencialmente evitado',r.esforco,'minutos de trabalho',d.pedidosAntes+' × '+d.tempoAntes+' − '+d.pedidosDepois+' × '+d.tempoDepois]].forEach(([label,value,unit,formula])=>{const card=document.createElement('div');card.className='metric';const title=document.createElement('span'),number=document.createElement('strong'),detail=document.createElement('small');title.textContent=label;number.textContent=value.toLocaleString('pt-BR',{maximumFractionDigits:2});detail.textContent=unit+' · '+formula;card.append(title,number,detail);metrics.append(card);});metrics.hidden=false;showInvitation();}catch{metrics.hidden=true;hideInvitation();}});
form.addEventListener('input',()=>{metrics.hidden=true;hideInvitation();});form.addEventListener('reset',()=>{metrics.hidden=true;hideInvitation();});checklist.addEventListener('submit',()=>showInvitation());checklist.addEventListener('reset',()=>{hideInvitation();});

}
