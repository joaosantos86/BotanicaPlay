/* Tela inicial: mostra o progresso salvo de cada jogo nos cartões. */
(function () {
  'use strict';

  const resumos = BP.ler('resumos', {});
  document.querySelectorAll('[data-resumo]').forEach((elemento) => {
    const texto = resumos[elemento.dataset.resumo];
    if (texto) elemento.textContent = texto;
  });
})();
