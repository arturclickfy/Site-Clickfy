const box = document.querySelector('.budget');
const fields = [...box.querySelectorAll('input')];
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
function updateCosts() {
  const [media, fee, ...counts] = fields.map((field) => field.valueAsNumber);
  const result = box.querySelector('output');
  if (
    fields.some((f) => !f.validity.valid || !Number.isFinite(f.valueAsNumber)) ||
    !Number.isFinite(media + fee)
  ) {
    result.textContent =
      'Preencha todos os campos com valores a partir de zero. Use números inteiros para as quantidades.';
    return;
  }
  if (counts[2] > counts[1] || counts[1] > counts[0]) {
    result.textContent =
      'Conte cada comprador uma vez por etapa. Confira se há mais vendas que propostas ou mais propostas que conversas.';
    return;
  }
  result.replaceChildren(
    ...['conversa', 'proposta', 'venda'].map((stage, i) => {
      const line = document.createElement('div');
      line.textContent = counts[i]
        ? brl.format((media + fee) / counts[i]) + ' por ' + stage
        : 'Sem ' + stage + ' no período';
      return line;
    }),
  );
}
box.addEventListener('input', updateCosts);
updateCosts();
box.hidden = false;
