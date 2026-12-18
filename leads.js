'use strict';
/* Captura de visitantes — etapa final (convite) do resultado das ferramentas.
   Este é o ÚNICO módulo da página que faz envio de dados, e só quando o visitante
   envia o formulário do convite. O que vai: nome, contato e o RESUMO do resultado
   (nunca as respostas). A lógica das ferramentas (app.js/ui.js) não coleta nada. */
const LEADS_ENDPOINT = 'https://leads.godeft.com.br/leads';
function wireLeadForm(form) {
  if (form.dataset.wired) return;
  form.dataset.wired = '1';
  const stage = form.closest('.result-stage') || form.parentElement;
  const done = stage.querySelector('.lead-done'), fail = stage.querySelector('.lead-fail'), skip = stage.querySelector('.lead-skip'), err = form.querySelector('.lead-error');
  const field = name => form.querySelector('[name="' + name + '"]');
  form.querySelector('[data-lead-skip]').addEventListener('click', () => { form.hidden = true; skip.hidden = false; });
  fail.querySelector('[data-lead-retry]').addEventListener('click', () => { fail.hidden = true; form.hidden = false; field('nome').focus(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const nome = field('nome').value.trim(), email = field('email').value.trim(), whatsapp = field('whatsapp').value.trim(), empresa = field('empresa').value.trim();
    if (!nome) { err.textContent = 'Para enviar, preciso do seu nome.'; field('nome').focus(); return; }
    if (!email && !whatsapp) { err.textContent = 'Informe seu e-mail ou seu WhatsApp — um dos dois basta.'; field('email').focus(); return; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Confira o e-mail, por favor — parece incompleto.'; field('email').focus(); return; }
    err.textContent = '';
    const payload = { nome, email, whatsapp, empresa, framework: form.dataset.framework, ferramenta: form.dataset.ferramenta, resumo: form.dataset.resumo, origem: location.href, enviadoEm: new Date().toISOString() };
    if (form.dataset.processo) payload.processo = form.dataset.processo;
    const btn = form.querySelector('.lead-send'), original = btn.textContent;
    btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      const r = await fetch(LEADS_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.hidden = true; done.hidden = false;
    } catch (_) {
      btn.disabled = false; btn.textContent = original;
      form.hidden = true; fail.hidden = false;
    }
  });
}
document.addEventListener('lead:stage', e => {
  const root = (e.detail && e.detail.root) || document;
  root.querySelectorAll('[data-lead-form]').forEach(wireLeadForm);
});
