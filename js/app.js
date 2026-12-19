/* =====================================================================
   APP.JS — toda a lógica do site "Para a minha lua".
   Não é preciso mexer aqui para trocar conteúdos: use o js/config.js.
   ===================================================================== */
(function () {
  "use strict";

  const C = window.CONFIG || {};
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  // Respeita quem pediu ao sistema para reduzir animações.
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Chaves usadas no armazenamento local do próprio navegador
  // (nada sai do aparelho: não há servidor, analytics nem formulário).
  const CHAVE_ABERTO = "lua-aberta";   // sessionStorage: não pedir a senha de novo na mesma aba
  const CHAVE_SIM = "lua-sim";         // localStorage: lembra que ela já disse "sim"

  // Leitura/escrita protegidas (alguns navegadores bloqueiam armazenamento em arquivo local).
  function lerGuardado(tipo, chave) { try { return window[tipo].getItem(chave); } catch (e) { return null; } }
  function guardar(tipo, chave, valor) { try { window[tipo].setItem(chave, valor); } catch (e) { /* tudo bem */ } }

  /* -------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------- */

  // Gerador de números "aleatórios" com semente: a floresta e as
  // estrelas ficam sempre iguais toda vez que o site abre.
  function aleatorioComSemente(semente) {
    let s = semente >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Lê datas "AAAA-MM-DD" ou "AAAA-MM-DDTHH:MM:SS" no horário local.
  function lerData(texto) {
    if (!texto) return null;
    const m = String(texto).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  }

  const formatoDataLonga = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  const formatoDataCurta = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

  function texto(sel, valor) {
    const el = $(sel);
    if (el) el.textContent = valor || "";
  }

  // Extrai tipo e id de um link do Spotify (aceita link com ?si=..., /intl-pt/ ou spotify:track:...).
  function lerSpotify(link) {
    const m = String(link || "").match(/(track|playlist|album|episode)[/:]([A-Za-z0-9]{22})/);
    return m ? { tipo: m[1], id: m[2] } : null;
  }

  function linkBuscaSpotify(titulo, artista) {
    return "https://open.spotify.com/search/" + encodeURIComponent((titulo + " " + (artista || "")).trim());
  }

  /* -------------------------------------------------------------
     Recadinho flutuante (usado nos segredos e avisos)
     ------------------------------------------------------------- */
  let timerRecado;
  function mostrarRecado(mensagem) {
    const el = $("#recado");
    el.textContent = mensagem;
    el.classList.add("visivel");
    clearTimeout(timerRecado);
    timerRecado = setTimeout(() => el.classList.remove("visivel"), 4800);
  }

  /* -------------------------------------------------------------
     Céu estrelado (canvas leve, ~30 quadros/s, pausa fora da tela)
     ------------------------------------------------------------- */
  function iniciarCeu() {
    const canvas = $("#ceu");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let estrelas = [];
    let largura = 0, altura = 0, larguraAnterior = -1;
    let quadro = null, ultimo = 0;

    function criarEstrelas() {
      const qtd = Math.min(240, Math.round((largura * altura) / 5200));
      estrelas = Array.from({ length: qtd }, () => ({
        x: Math.random(),
        y: Math.random() * 0.9,
        r: Math.random() * 1.15 + 0.25,
        base: Math.random() * 0.55 + 0.3,
        fase: Math.random() * Math.PI * 2,
        vel: Math.random() * 0.0016 + 0.0005,
        cor: Math.random() < 0.18 ? "205,184,247" : "236,236,255"
      }));
    }

    function redimensionar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      largura = window.innerWidth;
      altura = window.innerHeight;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // No celular a barra de endereço muda só a altura: mantém as mesmas estrelas.
      if (largura !== larguraAnterior) criarEstrelas();
      larguraAnterior = largura;
      desenhar(performance.now());
    }

    function desenhar(t) {
      ctx.clearRect(0, 0, largura, altura);
      for (const e of estrelas) {
        const brilho = reduzirMovimento ? e.base : e.base + Math.sin(t * e.vel + e.fase) * 0.3;
        ctx.globalAlpha = Math.max(0.05, Math.min(1, brilho));
        ctx.fillStyle = "rgb(" + e.cor + ")";
        ctx.beginPath();
        ctx.arc(e.x * largura, e.y * altura, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function animar(t) {
      if (t - ultimo > 33) { desenhar(t); ultimo = t; }
      quadro = requestAnimationFrame(animar);
    }

    let timerResize;
    window.addEventListener("resize", () => {
      clearTimeout(timerResize);
      timerResize = setTimeout(redimensionar, 150);
    });

    redimensionar();
    if (!reduzirMovimento) {
      quadro = requestAnimationFrame(animar);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) { cancelAnimationFrame(quadro); quadro = null; }
        else if (!quadro) quadro = requestAnimationFrame(animar);
      });
    }
  }

  /* -------------------------------------------------------------
     Floresta em SVG inline (pinheiros fechados, em 3 camadas)
     ------------------------------------------------------------- */
  function pinheiro(x, base, h, w) {
    // Lado esquerdo da árvore, de baixo para cima: [deslocamento x, altura]
    const lado = [[-0.5, -0.12], [-0.2, -0.38], [-0.4, -0.36], [-0.13, -0.62], [-0.28, -0.6], [0, -1]];
    const pts = [[x - 0.05 * w, base], [x - 0.05 * w, base - 0.12 * h]];
    lado.forEach(([a, b]) => pts.push([x + a * w, base + b * h]));
    lado.slice(0, -1).reverse().forEach(([a, b]) => pts.push([x - a * w, base + b * h]));
    pts.push([x + 0.05 * w, base - 0.12 * h], [x + 0.05 * w, base]);
    return "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
  }

  function criarFlorestaSVG(semente) {
    const rnd = aleatorioComSemente(semente);
    const L = 1200;
    function camada(qtd, base, hMin, hMax, cor) {
      let d = "";
      for (let i = 0; i < qtd; i++) {
        const x = ((i + 0.2 + rnd() * 0.6) / qtd) * L;
        const h = hMin + rnd() * (hMax - hMin);
        d += pinheiro(x, base + rnd() * 6, h, h * (0.36 + rnd() * 0.14));
      }
      return '<path d="' + d + '" fill="' + cor + '"/>';
    }
    return (
      '<svg viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" focusable="false">' +
      '<defs><linearGradient id="nevoa' + semente + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#8a5fd0" stop-opacity="0"/><stop offset="1" stop-color="#8a5fd0" stop-opacity=".18"/>' +
      "</linearGradient></defs>" +
      camada(34, 196, 100, 170, "#2a1a48") +
      '<rect x="0" y="80" width="1200" height="120" fill="url(#nevoa' + semente + ')"/>' +
      camada(28, 198, 70, 135, "#160d2b") +
      camada(22, 202, 45, 105, "#06040c") +
      '<rect x="0" y="192" width="1200" height="8" fill="#06040c"/>' +
      "</svg>"
    );
  }

  function montarFlorestas() {
    $$(".floresta").forEach((el, i) => { el.innerHTML = criarFlorestaSVG(7 + i * 13); });
  }

  /* -------------------------------------------------------------
     PORTAL — a palavra secreta.
     IMPORTANTE: isto NÃO é segurança de verdade. A senha está escrita
     no config.js e qualquer pessoa que olhe o código consegue ver.
     É um ritual, um detalhe simbólico do presente — não uma proteção.
     ------------------------------------------------------------- */
  function normalizar(t) {
    return String(t || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function iniciarPortal() {
    const acesso = C.acesso || {};
    const portal = $("#portal");
    const form = $("#form-senha");
    const campo = $("#senha");
    const msg = $("#portal-msg");
    let erros = 0;

    texto("#portal-convite", acesso.convite);

    // Já entrou nesta aba? Abre direto, sem ritual repetido.
    if (lerGuardado("sessionStorage", CHAVE_ABERTO) === "1") {
      abrirSite(false);
      return;
    }

    // Foco automático só com mouse (no celular abriria o teclado por cima da lua).
    if (window.matchMedia("(pointer: fine)").matches) setTimeout(() => campo.focus({ preventScroll: true }), 400);

    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (normalizar(campo.value) === normalizar(acesso.senha || "apapacho")) {
        msg.textContent = acesso.mensagemCerta || "";
        campo.blur();
        guardar("sessionStorage", CHAVE_ABERTO, "1");
        abrirSite(true);
      } else {
        const lista = acesso.mensagensErradas || ["Tenta de novo 🌙"];
        msg.textContent = lista[erros % lista.length];
        erros++;
        if (erros >= 2 && acesso.dica) {
          const dica = $("#portal-dica");
          dica.textContent = acesso.dica;
          dica.hidden = false;
        }
        portal.classList.remove("errou");
        void portal.offsetWidth; // reinicia a animação de balançar
        portal.classList.add("errou");
        campo.select();
      }
    });
  }

  function abrirSite(comAnimacao) {
    const portal = $("#portal");
    const site = $("#site");
    const mostrar = () => {
      portal.hidden = true;
      site.hidden = false;
      document.body.classList.remove("trancado");
      window.scrollTo(0, 0);
      const titulo = $("#t-contador");
      if (titulo) titulo.focus({ preventScroll: true });
    };
    if (!comAnimacao || reduzirMovimento) { mostrar(); return; }
    portal.classList.add("abrindo");
    setTimeout(() => portal.classList.add("saindo"), 900);
    setTimeout(mostrar, 1500);
  }

  /* -------------------------------------------------------------
     1. CONTADOR
     ------------------------------------------------------------- */
  function somarMeses(data, n) {
    const r = new Date(data.getTime());
    const dia = r.getDate();
    r.setDate(1);
    r.setMonth(r.getMonth() + n);
    const ultimoDia = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
    r.setDate(Math.min(dia, ultimoDia));
    return r;
  }

  // Diferença de calendário: anos, meses, dias, horas, minutos, segundos.
  function diferenca(de, ate) {
    let meses = (ate.getFullYear() - de.getFullYear()) * 12 + (ate.getMonth() - de.getMonth());
    let ancora = somarMeses(de, meses);
    if (ancora > ate) { meses--; ancora = somarMeses(de, meses); }
    let resto = Math.max(0, Math.floor((ate - ancora) / 1000));
    const dias = Math.floor(resto / 86400); resto %= 86400;
    const horas = Math.floor(resto / 3600); resto %= 3600;
    const minutos = Math.floor(resto / 60);
    const segundos = resto % 60;
    return { anos: Math.floor(meses / 12), meses: meses % 12, dias, horas, minutos, segundos };
  }

  const UNIDADES = [
    ["anos", "ano", "anos"],
    ["meses", "mês", "meses"],
    ["dias", "dia", "dias"],
    ["horas", "hora", "horas"],
    ["minutos", "minuto", "minutos"],
    ["segundos", "segundo", "segundos"]
  ];

  // Cria as 6 caixinhas uma vez; depois só troca os números.
  function prepararContador(el) {
    el.innerHTML = "";
    const prefixo = document.createElement("p");
    prefixo.className = "contador__prefixo";
    prefixo.hidden = true;
    el.appendChild(prefixo);
    const refs = { prefixo };
    UNIDADES.forEach(([chave]) => {
      const caixa = document.createElement("div");
      caixa.className = "contador__caixa";
      caixa.innerHTML = '<span class="contador__numero">0</span><span class="contador__rotulo"></span>';
      el.appendChild(caixa);
      refs[chave] = { num: caixa.children[0], rot: caixa.children[1] };
    });
    return refs;
  }

  function atualizarContador(refs, data, agora) {
    const futuro = data > agora;
    const d = futuro ? diferenca(agora, data) : diferenca(data, agora);
    refs.prefixo.hidden = !futuro;
    refs.prefixo.textContent = futuro ? "faltam" : "";
    UNIDADES.forEach(([chave, sing, plural]) => {
      const v = d[chave];
      const txt = chave === "anos" || chave === "meses" || chave === "dias" ? String(v) : String(v).padStart(2, "0");
      if (refs[chave].num.textContent !== txt) refs[chave].num.textContent = txt;
      refs[chave].rot.textContent = v === 1 ? sing : plural;
    });
  }

  // Data usada no contador "desde o sim".
  function dataDoSim() {
    const configurada = lerData((C.pedido || {}).dataDoSim);
    const clique = Number(lerGuardado("localStorage", CHAVE_SIM));
    if (configurada && configurada <= new Date()) return configurada;
    if (clique) return new Date(clique);
    return configurada || new Date();
  }

  let refsSim = null;
  function mostrarContadorDoSim() {
    const bloco = $("#bloco-sim");
    if (!refsSim) refsSim = prepararContador($("#contador-sim"));
    texto("#titulo-sim", (C.contador || {}).tituloDesdeOSim || "…e desde o sim");
    texto("#sim-data", formatoDataLonga.format(dataDoSim()));
    bloco.hidden = false;
    atualizarContador(refsSim, dataDoSim(), new Date());
  }

  function atualizarAstro() {
    const cfg = C.contador || {};
    const hora = new Date().getHours();
    const nasce = cfg.horaNascerDoSol ?? 6;
    const poe = cfg.horaPorDoSol ?? 18;
    const dia = hora >= nasce && hora < poe;
    const astro = $("#astro");
    astro.classList.toggle("sol", dia);
    astro.classList.toggle("lua", !dia);
    texto("#astro-legenda", dia ? cfg.textoDia : cfg.textoNoite);
  }

  function iniciarContador() {
    const cfg = C.contador || {};
    const inicio = lerData(cfg.dataInicio) || new Date(2026, 6, 22);
    texto("#contador-titulo", cfg.titulo);
    texto("#contador-data", formatoDataLonga.format(inicio));
    texto("#contador-sub", cfg.subtitulo);

    const refs = prepararContador($("#contador-juntos"));
    const tique = () => {
      const agora = new Date();
      atualizarContador(refs, inicio, agora);
      if (refsSim && !$("#bloco-sim").hidden) atualizarContador(refsSim, dataDoSim(), agora);
    };
    tique();
    setInterval(tique, 1000);

    atualizarAstro();
    setInterval(atualizarAstro, 60 * 1000);

    if (lerGuardado("localStorage", CHAVE_SIM)) mostrarContadorDoSim();
  }

  /* -------------------------------------------------------------
     2. ESTRELAS COM FRASES
     ------------------------------------------------------------- */
  const SVG_ESTRELA =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 7.2 7.6.3-6 4.7 2.1 7.3L12 16.8 5.7 21l2.1-7.3-6-4.7 7.6-.3z"/></svg>';

  function iniciarEstrelas() {
    const cfg = C.estrelas || {};
    const frases = cfg.frases || [];
    texto("#t-estrelas", cfg.titulo);
    texto("#estrelas-instrucao", cfg.instrucao);

    const area = $("#constelacao");
    const linhas = $(".constelacao__linhas", area);
    const fraseEl = $("#frase-texto");
    const progresso = $("#estrelas-progresso");
    const vistas = new Set();
    const rnd = aleatorioComSemente(2207);

    // Distribui as estrelas numa grade com um pouco de bagunça (sem sobrepor).
    const n = frases.length;
    const colunas = n <= 4 ? 2 : 3;
    const linhasGrade = Math.ceil(n / colunas);
    const pontos = [];
    frases.forEach((frase, i) => {
      const col = i % colunas;
      const lin = Math.floor(i / colunas);
      const x = 10 + ((col + 0.2 + rnd() * 0.6) / colunas) * 80;
      const y = 8 + ((lin + 0.2 + rnd() * 0.6) / linhasGrade) * 84;
      pontos.push(x.toFixed(1) + "," + y.toFixed(1));

      const b = document.createElement("button");
      b.type = "button";
      b.className = "estrela";
      b.style.left = x + "%";
      b.style.top = y + "%";
      b.style.setProperty("--atraso", (rnd() * 3).toFixed(2) + "s");
      b.setAttribute("aria-label", "Estrela " + (i + 1) + " de " + n);
      b.innerHTML = SVG_ESTRELA;
      b.addEventListener("click", () => revelar(i, b, frase));
      area.appendChild(b);
    });
    linhas.innerHTML = '<polyline points="' + pontos.join(" ") + '"/>';

    function revelar(i, botao, frase) {
      $$(".estrela.ativa", area).forEach(e => e.classList.remove("ativa"));
      botao.classList.add("ativa", "vista");
      vistas.add(i);
      fraseEl.classList.remove("surgir");
      void fraseEl.offsetWidth;
      fraseEl.textContent = "“" + frase + "”";
      fraseEl.classList.add("surgir");
      progresso.textContent = vistas.size === n && cfg.textoFinal
        ? cfg.textoFinal
        : vistas.size + " de " + n + " estrelas acesas";
    }
  }

  /* -------------------------------------------------------------
     3. PLAYLIST e players do Spotify (em qualquer seção)
     ------------------------------------------------------------- */
  function criarIframeSpotify(sp, titulo) {
    const f = document.createElement("iframe");
    f.src = "https://open.spotify.com/embed/" + sp.tipo + "/" + sp.id + "?utm_source=generator&theme=0";
    f.title = "Player do Spotify: " + titulo;
    f.loading = "lazy";
    f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    return f;
  }

  function criarCartaoMusica(m) {
    const card = document.createElement("div");
    card.className = "musica";
    const sp = lerSpotify(m.spotify);
    const linkAbrir = sp ? "https://open.spotify.com/" + sp.tipo + "/" + sp.id : linkBuscaSpotify(m.titulo, m.artista);

    const topo = document.createElement("div");
    topo.className = "musica__topo";
    const nome = document.createElement("p");
    nome.className = "musica__nome";
    nome.textContent = m.titulo || "";
    if (m.artista) {
      const art = document.createElement("span");
      art.className = "musica__artista";
      art.textContent = " — " + m.artista;
      nome.appendChild(art);
    }
    topo.appendChild(nome);

    if (sp && navigator.onLine !== false) {
      // Link alternativo, caso o player não carregue.
      const a = document.createElement("a");
      a.className = "musica__link";
      a.href = linkAbrir;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "abrir ↗";
      topo.appendChild(a);
      card.appendChild(topo);
      card.appendChild(criarIframeSpotify(sp, m.titulo));
    } else {
      // Sem link ainda (placeholder) ou sem internet: cartão com botão.
      card.appendChild(topo);
      const a = document.createElement("a");
      a.className = "musica__vazio";
      a.href = linkAbrir;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = '<span aria-hidden="true">▶</span><span>Ouvir no Spotify</span>';
      card.appendChild(a);
    }

    if (m.nota) {
      const p = document.createElement("p");
      p.className = "musica__nota";
      p.textContent = m.nota;
      card.appendChild(p);
    }
    return card;
  }

  function iniciarPlaylist() {
    const cfg = C.playlist || {};
    texto("#t-playlist", cfg.titulo);
    texto("#playlist-descricao", cfg.descricao);
    const link = $("#link-playlist");
    link.href = cfg.link || "https://open.spotify.com/";
    link.textContent = cfg.textoBotao || "Abrir a playlist";

    (C.musicas || []).forEach(m => {
      const destino = $('[data-musicas="' + (m.secao || "playlist") + '"]') || $('[data-musicas="playlist"]');
      destino.appendChild(criarCartaoMusica(m));
    });
  }

  /* -------------------------------------------------------------
     4. ARQUIVO DO CASO
     ------------------------------------------------------------- */
  function placeholderFoto() {
    const d = document.createElement("div");
    d.className = "evidencia__vazia";
    d.innerHTML = '<span aria-hidden="true">🌙</span><span>foto em breve</span>';
    return d;
  }

  function iniciarCaso() {
    const cfg = C.caso || {};
    texto("#t-caso", cfg.titulo);
    texto("#caso-etiqueta", cfg.etiqueta);
    texto("#caso-intro", cfg.introducao);
    texto("#caso-padrao", cfg.padrao);

    // Evidências (fotos)
    const grade = $("#evidencias");
    const rnd = aleatorioComSemente(20);
    (cfg.evidencias || []).forEach((ev, i) => {
      const numero = String(i + 1).padStart(2, "0");
      const fig = document.createElement("figure");
      fig.className = "evidencia";
      fig.style.setProperty("--giro", ((rnd() - 0.5) * 6).toFixed(1) + "deg");

      if (ev.arquivo) {
        const img = document.createElement("img");
        img.className = "evidencia__foto";
        img.src = ev.arquivo;
        img.alt = ev.legenda ? "Evidência nº " + numero + ": " + ev.legenda : "Evidência nº " + numero;
        img.loading = "lazy";
        img.decoding = "async";
        // Foto ainda não existe? Troca pela moldura "foto em breve".
        img.addEventListener("error", () => img.replaceWith(placeholderFoto()));
        fig.appendChild(img);
      } else {
        fig.appendChild(placeholderFoto());
      }

      const etiqueta = document.createElement("span");
      etiqueta.className = "evidencia__etiqueta";
      etiqueta.textContent = "Evidência nº " + numero;
      fig.appendChild(etiqueta);

      if (ev.legenda) {
        const cap = document.createElement("figcaption");
        cap.textContent = ev.legenda;
        fig.appendChild(cap);
      }
      grade.appendChild(fig);
    });

    // Linha do tempo (dias 20 ganham destaque)
    const lista = $("#linha-do-tempo");
    (cfg.linhaDoTempo || []).forEach(item => {
      const data = lerData(item.data);
      const li = document.createElement("li");
      li.className = "linha__item";
      const ehDia20 = data && data.getDate() === 20;
      if (ehDia20) li.classList.add("linha__item--20");

      const quando = document.createElement("time");
      quando.className = "linha__data";
      if (data) quando.dateTime = item.data;
      quando.textContent = (data ? formatoDataCurta.format(data) : item.data) + (item.hora ? " · " + item.hora : "");
      li.appendChild(quando);

      if (ehDia20) {
        const selo = document.createElement("span");
        selo.className = "selo-20";
        selo.textContent = "DIA 20";
        li.appendChild(selo);
      }

      const tit = document.createElement("strong");
      tit.className = "linha__titulo";
      tit.textContent = item.titulo || "";
      li.appendChild(tit);

      if (item.descricao) {
        const p = document.createElement("p");
        p.className = "linha__desc";
        p.textContent = item.descricao;
        li.appendChild(p);
      }
      lista.appendChild(li);
    });
  }

  /* -------------------------------------------------------------
     5. A CARTA (+ música que começa no clique)
     ------------------------------------------------------------- */
  let audioCarta = null;
  let controleSpotify = null;
  let timerFade = null;

  function fade(audio, alvo, duracao, depois) {
    clearInterval(timerFade);
    const passos = 20;
    const inicio = audio.volume;
    let i = 0;
    timerFade = setInterval(() => {
      i++;
      audio.volume = Math.max(0, Math.min(1, inicio + (alvo - inicio) * (i / passos)));
      if (i >= passos) { clearInterval(timerFade); if (depois) depois(); }
    }, duracao / passos);
  }

  // Precisa ser chamada DIRETO no clique: é o toque dela que libera o áudio no navegador.
  function tocarMusicaDaCarta() {
    const m = (C.carta || {}).musica || {};
    const caixa = $("#carta-musica");

    if (audioCarta) { // já carregada antes: só volta a tocar
      audioCarta.play().then(() => fade(audioCarta, 0.8, 1200)).catch(() => {});
      return;
    }
    if (controleSpotify) { try { controleSpotify.resume(); } catch (e) { /* ignora */ } return; }

    if (m.audioLocal) {
      const a = new Audio(m.audioLocal);
      a.loop = true;
      a.volume = 0;
      a.play()
        .then(() => { audioCarta = a; fade(a, 0.8, 1500); mostrarNomeMusica(caixa, m); })
        .catch(() => usarSpotifyNaCarta(caixa, m)); // arquivo não existe → tenta Spotify
    } else {
      usarSpotifyNaCarta(caixa, m);
    }
  }

  function mostrarNomeMusica(caixa, m) {
    if (!m.titulo) return;
    caixa.innerHTML = "";
    const p = document.createElement("p");
    p.textContent = "♪ tocando agora: " + m.titulo + (m.artista ? " — " + m.artista : "");
    caixa.appendChild(p);
  }

  function usarSpotifyNaCarta(caixa, m) {
    const sp = lerSpotify(m.spotify);
    if (!sp || caixa.dataset.pronto) return;
    caixa.dataset.pronto = "1";
    caixa.innerHTML = "";
    const p = document.createElement("p");
    p.textContent = "♪ " + (m.titulo ? m.titulo + (m.artista ? " — " + m.artista : "") : "a música desta carta") + " (se não começar sozinha, é só dar play)";
    caixa.appendChild(p);
    const alvo = document.createElement("div");
    caixa.appendChild(alvo);

    // Fallback simples caso a API do Spotify não carregue.
    const fallback = () => {
      if (controleSpotify) return;
      alvo.replaceWith(criarIframeSpotify(sp, m.titulo || "música da carta"));
    };

    // API oficial de embed do Spotify: permite mandar dar play depois do clique.
    // (Alguns navegadores de celular ainda bloqueiam o autoplay; aí ela só toca no play.)
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      IFrameAPI.createController(alvo, { uri: "spotify:" + sp.tipo + ":" + sp.id, width: "100%", height: 80 }, (ctrl) => {
        controleSpotify = ctrl;
        ctrl.addListener("ready", () => { try { ctrl.play(); } catch (e) { /* ignora */ } });
      });
    };
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    s.onerror = fallback;
    document.body.appendChild(s);
    setTimeout(fallback, 6000);
  }

  function pararMusicaDaCarta() {
    if (audioCarta) fade(audioCarta, 0, 800, () => audioCarta.pause());
    if (controleSpotify) { try { controleSpotify.pause(); } catch (e) { /* ignora */ } }
  }

  function iniciarCarta() {
    const cfg = C.carta || {};
    texto("#t-carta", cfg.titulo);
    texto("#carta-instrucao", cfg.instrucao);
    texto("#envelope-para", cfg.destinatario);
    texto("#carta-saudacao", cfg.saudacao);
    texto("#carta-despedida", cfg.despedida);
    texto("#carta-assinatura", cfg.assinatura);
    const corpo = $("#carta-texto");
    (cfg.paragrafos || []).forEach(t => {
      const p = document.createElement("p");
      p.textContent = t;
      corpo.appendChild(p);
    });

    const envelope = $("#envelope");
    const modal = $("#carta-modal");
    const fechar = $("#carta-fechar");
    let timerAbrir;

    function abrir() {
      if (envelope.classList.contains("aberto")) return;
      tocarMusicaDaCarta();               // no mesmo clique, para o navegador liberar o som
      envelope.classList.add("aberto");
      clearTimeout(timerAbrir);
      timerAbrir = setTimeout(() => {
        modal.hidden = false;
        document.body.style.overflow = "hidden";
        $(".carta-papel", modal).scrollTop = 0;
        fechar.focus({ preventScroll: true });
      }, reduzirMovimento ? 0 : 1150);
    }

    function fecharCarta() {
      modal.hidden = true;
      document.body.style.overflow = "";
      pararMusicaDaCarta();
      envelope.classList.remove("aberto");   // volta ao envelope fechado
      envelope.focus({ preventScroll: true });
    }

    envelope.addEventListener("click", abrir);
    fechar.addEventListener("click", fecharCarta);
    modal.addEventListener("click", (e) => { if (e.target === modal) fecharCarta(); });
    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") fecharCarta();
      // Mantém o foco do teclado dentro da carta
      if (e.key === "Tab") {
        const focaveis = $$("button, a, iframe", modal);
        const primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
      }
    });
  }

  /* -------------------------------------------------------------
     6. O PEDIDO (o "Não" foge; o "Sim" faz chover estrelas)
     ------------------------------------------------------------- */
  function chuvaDeEstrelas() {
    const chuva = $("#chuva");
    const simbolos = ["⭐", "🌙", "✨", "🌕", "💜", "🌟"];
    const qtd = reduzirMovimento ? 0 : (window.innerWidth < 600 ? 45 : 80);
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement("span");
      s.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
      s.style.left = Math.random() * 100 + "vw";
      s.style.setProperty("--tam", (16 + Math.random() * 22).toFixed(0) + "px");
      s.style.setProperty("--dur", (2.6 + Math.random() * 2.8).toFixed(2) + "s");
      s.style.setProperty("--atraso", (Math.random() * 1.8).toFixed(2) + "s");
      s.style.setProperty("--giro", ((Math.random() - 0.5) * 720).toFixed(0) + "deg");
      chuva.appendChild(s);
    }
    setTimeout(() => { chuva.innerHTML = ""; }, 7000);
  }

  function iniciarPedido() {
    const cfg = C.pedido || {};
    const secao = $("#pedido");
    const sim = $("#botao-sim");
    const nao = $("#botao-nao");
    const msg = $("#pedido-msg");
    texto("#t-pedido", cfg.pergunta);
    sim.textContent = cfg.textoSim || "Sim";
    nao.textContent = cfg.textoNao || "Não";
    texto("#celebracao-titulo", cfg.celebracaoTitulo);
    texto("#celebracao-texto", cfg.celebracaoTexto);
    $("#botao-repetir").textContent = cfg.textoRepetir || "De novo";

    let tentativas = 0;
    let ignorarClique = false;

    // Move o "Não" para um lugar aleatório dentro da parte visível da seção.
    function fugir(px, py) {
      const margem = 12;
      const rs = secao.getBoundingClientRect();
      const nav = $(".nav").getBoundingClientRect();
      const topoVisivel = Math.max(rs.top, 0) + margem;
      const baseVisivel = Math.min(rs.bottom, nav.top, window.innerHeight) - margem;
      const bw = nao.offsetWidth, bh = nao.offsetHeight;
      const rSim = sim.getBoundingClientRect();

      let x = 0, y = 0;
      for (let t = 0; t < 30; t++) {
        x = margem + Math.random() * Math.max(0, window.innerWidth - bw - margem * 2);
        y = topoVisivel + Math.random() * Math.max(0, baseVisivel - topoVisivel - bh);
        const longeDoDedo = px == null || Math.hypot(x + bw / 2 - px, y + bh / 2 - py) > 110;
        const foraDoSim = x + bw < rSim.left - 8 || x > rSim.right + 8 || y + bh < rSim.top - 8 || y > rSim.bottom + 8;
        if (longeDoDedo && foraDoSim) break;
      }
      // Converte de coordenadas da tela para coordenadas do contêiner posicionado.
      nao.classList.add("fugindo");
      const ref = (nao.offsetParent || secao).getBoundingClientRect();
      nao.style.left = (x - ref.left) + "px";
      nao.style.top = (y - ref.top) + "px";

      const frases = cfg.frasesDoNao || [];
      if (frases.length) msg.textContent = frases[tentativas % frases.length];
      tentativas++;
      // O "Sim" vai ficando maior a cada tentativa (até um limite).
      sim.style.setProperty("--escala-sim", Math.min(1 + tentativas * 0.08, 1.5).toFixed(2));
    }

    // Mouse: foge ao se aproximar. Toque: foge no primeiro toque.
    nao.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") fugir(e.clientX, e.clientY); });
    nao.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      ignorarClique = true;
      setTimeout(() => { ignorarClique = false; }, 450);
      fugir(e.clientX, e.clientY);
    });
    nao.addEventListener("click", (e) => {   // teclado (Enter/Espaço) também não consegue
      e.preventDefault();
      if (!ignorarClique) fugir(null, null);
    });
    // Se a tela mudar de tamanho, devolve o "Não" ao lugar original.
    window.addEventListener("resize", () => { nao.classList.remove("fugindo"); nao.style.left = nao.style.top = ""; });

    function celebrar(primeiraVez) {
      $("#pedido-pergunta").hidden = true;
      const cel = $("#pedido-celebracao");
      cel.hidden = false;
      if (primeiraVez) $("#celebracao-titulo").focus({ preventScroll: true });
      mostrarContadorDoSim();
    }

    sim.addEventListener("click", () => {
      if (!lerGuardado("localStorage", CHAVE_SIM)) guardar("localStorage", CHAVE_SIM, String(Date.now()));
      celebrar(true);
      chuvaDeEstrelas();
    });
    $("#botao-repetir").addEventListener("click", chuvaDeEstrelas);

    // Se ela já disse sim antes, a tela final já aparece celebrando.
    if (lerGuardado("localStorage", CHAVE_SIM)) celebrar(false);
  }

  /* -------------------------------------------------------------
     Segredos (easter eggs) e navegação
     ------------------------------------------------------------- */
  function iniciarSegredos() {
    const frases = C.segredos || {};
    $$("[data-segredo]").forEach(b => {
      b.addEventListener("click", () => {
        const f = frases[b.dataset.segredo];
        if (f) mostrarRecado(f);
      });
    });
  }

  function iniciarNavegacao() {
    const itens = $$(".nav__item");
    if (!("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach(en => {
        if (!en.isIntersecting) return;
        itens.forEach(a => {
          const ativo = a.getAttribute("href") === "#" + en.target.id;
          a.classList.toggle("ativo", ativo);
          if (ativo) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach(s => obs.observe(s));
  }

  /* -------------------------------------------------------------
     Início
     ------------------------------------------------------------- */
  function iniciar() {
    texto("#rodape-texto", C.rodape);
    iniciarCeu();
    montarFlorestas();
    iniciarContador();
    iniciarEstrelas();
    iniciarPlaylist();
    iniciarCaso();
    iniciarCarta();
    iniciarPedido();
    iniciarSegredos();
    iniciarNavegacao();
    iniciarPortal();   // por último: pode abrir o site direto se já entrou nesta aba
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
