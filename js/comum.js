/* ==========================================================
   BotânicaPlay — funções compartilhadas por todos os jogos
   Persistência em localStorage com prefixo "botanicaplay:".
   ========================================================== */
(function () {
  'use strict';

  const PREFIXO = 'botanicaplay:';
  const SVG = 'class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"';

  const icones = {
    folha: `<svg ${SVG}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    check: `<svg ${SVG}><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>`,
    alerta: `<svg ${SVG}><circle cx="12" cy="12" r="10"/><path d="M12 8v5"/><path d="M12 16h.01"/></svg>`,
    certo: `<svg ${SVG}><path d="M20 6 9 17l-5-5"/></svg>`,
    xis: `<svg ${SVG}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    seta: `<svg ${SVG}><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`
  };

  /* ---------- localStorage (com proteção para navegadores que bloqueiam) ---------- */
  function ler(chave, padrao) {
    try {
      const valor = localStorage.getItem(PREFIXO + chave);
      return valor === null ? padrao : JSON.parse(valor);
    } catch (erro) {
      return padrao;
    }
  }

  function salvar(chave, valor) {
    try {
      localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
    } catch (erro) {
      /* armazenamento indisponível: o jogo continua sem salvar */
    }
  }

  /** Texto curto exibido no cartão do jogo na tela inicial. */
  function salvarResumo(jogo, texto) {
    const resumos = ler('resumos', {});
    resumos[jogo] = texto;
    salvar('resumos', resumos);
  }

  /* ---------- utilidades ---------- */
  function embaralhar(lista) {
    const copia = lista.slice();
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  /** Remove acentos e passa para maiúsculas: "Estômato" -> "ESTOMATO". */
  function normalizar(texto) {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  }

  /* ---------- mensagens ---------- */
  let regiaoAoVivo = null;
  function anunciar(texto) {
    if (!regiaoAoVivo) {
      regiaoAoVivo = document.createElement('div');
      regiaoAoVivo.className = 'sr-only';
      regiaoAoVivo.setAttribute('aria-live', 'polite');
      document.body.appendChild(regiaoAoVivo);
    }
    regiaoAoVivo.textContent = '';
    setTimeout(() => { regiaoAoVivo.textContent = texto; }, 60);
  }

  /** Preenche a faixa de vitória (role="status"). tipo = "vitoria" | "derrota". */
  function mostrarMensagem(elemento, texto, tipo) {
    const derrota = tipo === 'derrota';
    elemento.classList.toggle('derrota', derrota);
    elemento.innerHTML = (derrota ? icones.alerta : icones.check) + '<span></span>';
    elemento.querySelector('span').textContent = texto;
  }

  function limparMensagem(elemento) {
    elemento.innerHTML = '';
    elemento.classList.remove('derrota');
  }

  window.BP = {
    icones,
    ler,
    salvar,
    salvarResumo,
    embaralhar,
    normalizar,
    anunciar,
    mostrarMensagem,
    limparMensagem
  };
})();
