/* =====================================================================
   CONFIG.JS — TODO o conteúdo editável do site mora aqui.

   Isaias: para trocar textos, frases, carta, fotos, músicas e datas,
   mexa SÓ neste arquivo (e na pasta fotos/ e audio/). O resto do código
   lê tudo daqui automaticamente.

   Dicas rápidas:
   - Textos ficam sempre entre aspas: "assim".
   - Se o texto tiver aspas duplas dentro, use aspas curvas “assim” ou \".
   - Cada item de uma lista termina com vírgula (menos o último, se quiser).
   - Datas no formato "AAAA-MM-DDTHH:MM:SS" (ano-mês-dia T hora:min:seg).
   - Links do Spotify: no app, toque em ⋯ > Compartilhar > Copiar link
     e cole aqui do jeito que vier (pode ter ?si=... no final, tudo bem).
   ===================================================================== */

window.CONFIG = {

  /* -------------------------------------------------------------
     ACESSO — a tela inicial com a lua e a palavra secreta.
     ------------------------------------------------------------- */
  acesso: {
    // A palavra que abre o site (maiúsculas e acentos não importam).
    // É a palavra gravada na aliança: "um abraço que toca a alma".
    senha: "apapacho",

    // Texto pequeno embaixo do título, antes de digitar.
    convite: "Digite a palavra que só nós dois sabemos.",

    // Dica que aparece depois de 2 tentativas erradas.
    dica: "Dica: está gravada na nossa aliança 💍",

    // Mensagens carinhosas para quando ela errar (vão se alternando).
    mensagensErradas: [
      "Quase, minha lua. Tenta de novo 🌙",
      "Não foi dessa vez… mas eu espero o tempo que for.",
      "Respira, pensa em mim e tenta outra vez 💜"
    ],

    // Mensagem que aparece rapidinho quando ela acerta.
    mensagemCerta: "Apapacho. Pode entrar 🌕"
  },

  /* -------------------------------------------------------------
     CONTADOR — tempo juntos, atualizado a cada segundo.
     ------------------------------------------------------------- */
  contador: {
    // Data e hora em que tudo (re)começou: voltaram a conversar de verdade.
    dataInicio: "2026-07-22T00:00:00",

    // Título que aparece antes da data (a data é escrita automaticamente).
    titulo: "Estamos juntos desde",

    // Frase menor embaixo do título.
    subtitulo: "o dia em que voltamos a conversar de verdade",

    // Sol e lua se alternam no topo conforme a hora de quem abre o site.
    // Hora (0 a 23) em que começa o "dia" e em que começa a "noite".
    horaNascerDoSol: 6,
    horaPorDoSol: 18,

    // Frases que acompanham o sol (de dia) e a lua (de noite).
    textoDia: "Agora é dia: o seu sol está acordado, pensando em você ☀️",
    textoNoite: "Agora é noite: a minha lua está no céu 🌙",

    // Título do segundo contador, que aparece depois que ela disser "Sim".
    tituloDesdeOSim: "…e desde o sim"
  },

  /* -------------------------------------------------------------
     ESTRELAS COM FRASES — cada estrela revela uma frase.
     Pode colocar quantas frases quiser: cada frase vira uma estrela.
     ------------------------------------------------------------- */
  estrelas: {
    titulo: "Estrelas que eu escrevi para você",
    instrucao: "Toque em uma estrela.",
    // Texto que aparece depois que ela abrir todas.
    textoFinal: "Você acendeu o céu inteiro. Como sempre faz comigo.",
    frases: [
      "Eu vejo a sua alma, e ela é uma água-viva roxa",
      "O mundo parece mais bonito quando olhado pelos seus olhos",
      "Eu anseio por habitar esse seu infinito particular",
      "Como é bonito ser jovem enquanto me perco na sua luz",
      "Eu escreveria sobre você todos os dias, e nunca faltaria conteúdo, pois eu enxergo um infinito em ti",
      "Como um lírio roxo que chama tanta atenção em meio a tantas outras flores... eu escolheria você",
      "Você é o privilégio que eu sempre desejei e nunca imaginei ter",
      "É você… Só você…"
    ]
  },

  /* -------------------------------------------------------------
     PLAYLIST — a playlist 🌕 do Spotify.
     ------------------------------------------------------------- */
  playlist: {
    titulo: "A playlist que nos conecta",
    // Texto de apresentação da seção.
    descricao: "Ela existe desde o começo da nossa história. Cada música aqui é um pedacinho de nós.",
    // Link da playlist completa.
    link: "https://open.spotify.com/playlist/7jYreWplB58mN9mLLP0pFt",
    textoBotao: "Abrir a playlist 🌕 completa"
  },

  /* -------------------------------------------------------------
     MÚSICAS — players do Spotify espalhados pelo site.
     Cada música tem:
       titulo  → nome da música
       artista → quem canta
       spotify → link da FAIXA no Spotify (cole o link copiado do app).
                 Enquanto estiver vazio "", aparece um cartão bonito com
                 um botão que busca a música no Spotify.
       secao   → em qual parte do site o player aparece:
                 "contador", "estrelas", "playlist", "caso" ou "pedido"
       nota    → frase curtinha opcional sobre a música ("" para nenhuma)
     PLACEHOLDERS: troque pelas faixas que você escolher da playlist.
     ------------------------------------------------------------- */
  musicas: [
    {
      titulo: "Purple Rain",
      artista: "Prince",
      spotify: "",
      secao: "playlist",
      nota: ""
    },
    {
      titulo: "White Ferrari",
      artista: "Frank Ocean",
      spotify: "",
      secao: "playlist",
      nota: ""
    },
    {
      titulo: "Unchained Melody",
      artista: "The Righteous Brothers",
      spotify: "",
      secao: "playlist",
      nota: ""
    }
  ],

  /* -------------------------------------------------------------
     ARQUIVO DO CASO — pasta de investigação (tom divertido!).
     ------------------------------------------------------------- */
  caso: {
    titulo: "Arquivo do caso",
    // Escrito na aba da pasta.
    etiqueta: "CASO Nº 20 — ISAIAS & MAYRA",
    // Texto de introdução, em tom de investigador.
    introducao: "Relatório oficial do investigador responsável. Todas as provas apontam para a mesma conclusão.",

    // EVIDÊNCIAS = fotos. Coloque os arquivos na pasta fotos/ com
    // exatamente o nome escrito em "arquivo". Enquanto a foto não existir,
    // aparece uma moldura com "foto em breve".
    // Pode adicionar ou remover evidências à vontade.
    evidencias: [
      { arquivo: "fotos/evidencia-01.jpg", legenda: "Legenda da evidência nº 01 (em breve)" },
      { arquivo: "fotos/evidencia-02.jpg", legenda: "Legenda da evidência nº 02 (em breve)" },
      { arquivo: "fotos/evidencia-03.jpg", legenda: "Legenda da evidência nº 03 (em breve)" },
      { arquivo: "fotos/evidencia-04.jpg", legenda: "Legenda da evidência nº 04 (em breve)" }
    ],

    // LINHA DO TEMPO do caso. Datas no formato "AAAA-MM-DD".
    // Datas que caem no dia 20 ganham destaque automático.
    linhaDoTempo: [
      {
        data: "2026-07-22",
        hora: "",
        titulo: "O caso é reaberto",
        descricao: "Voltamos a conversar de verdade."
      },
      {
        data: "2026-09-20",
        hora: "22:59",
        titulo: "Primeira vez na casa dela",
        descricao: "Às 22:59, o primeiro “eu te amo” dele."
      },
      {
        data: "2026-10-20",
        hora: "",
        titulo: "Um mês do dia 20",
        descricao: "O padrão começa a ficar evidente."
      },
      {
        data: "2027-01-20",
        hora: "",
        titulo: "O pedido",
        descricao: "O dia em que o caso ganha um novo capítulo."
      }
    ],

    // Conclusão do investigador sobre o padrão dos dias 20.
    padrao: "Padrão identificado: todo dia 20, a nossa história muda de capítulo."
  },

  /* -------------------------------------------------------------
     A CARTA — o envelope que abre e toca uma música.
     PLACEHOLDER: escreva a carta de verdade aqui depois.
     Cada item da lista "paragrafos" vira um parágrafo.
     ------------------------------------------------------------- */
  carta: {
    titulo: "A carta",
    instrucao: "Toque no envelope.",
    // Escrito do lado de fora do envelope.
    destinatario: "Para a minha lua",
    saudacao: "Minha lua,",
    paragrafos: [
      "(Carta provisória — a de verdade ainda está sendo escrita.)",
      "Dizem que a lua não tem luz própria e que só brilha porque o sol a encontra. Comigo é o contrário: eu é que aprendi a brilhar depois que te encontrei.",
      "Se isso fosse um documentário de crime, eu seria o suspeito óbvio: visto inúmeras vezes perto de você, com motivo claro e nenhum álibi. Eu confesso.",
      "Enquanto a carta de verdade não chega, fica aqui um apapacho: um abraço que toca a alma."
    ],
    despedida: "Do seu sol,",
    assinatura: "Isaias — para Mayra",

    // Música que começa a tocar quando ela abre o envelope.
    // 1º o site tenta o arquivo local (coloque o mp3 em audio/carta.mp3).
    // 2º se não existir, usa o link do Spotify abaixo (cole o link da faixa).
    // Se os dois estiverem vazios/inexistentes, a carta abre sem música.
    musica: {
      audioLocal: "audio/carta.mp3",
      spotify: "",
      // Só para mostrar o nome da música dentro da carta.
      titulo: "",
      artista: ""
    }
  },

  /* -------------------------------------------------------------
     O PEDIDO — a tela final.
     ------------------------------------------------------------- */
  pedido: {
    pergunta: "Mayra, você quer namorar comigo?",
    textoSim: "Sim",
    textoNao: "Não",
    // Frases que aparecem a cada vez que o "Não" foge.
    frasesDoNao: [
      "Ops, esse botão é tímido 🙈",
      "Ele foge da lua, coitado.",
      "Tem certeza? O sol está esperando…",
      "Esse botão está com defeito desde 22 de julho.",
      "Acho que só sobrou uma opção 💜"
    ],
    // Mensagem de celebração depois do "Sim".
    celebracaoTitulo: "O sol e a lua, enfim, no mesmo céu.",
    celebracaoTexto: "Caso encerrado. Veredito: para sempre. 🌕☀️",
    textoRepetir: "Ver a chuva de estrelas de novo",

    // Data oficial do "sim" usada no contador "desde o sim".
    // Se essa data ainda estiver no futuro quando ela clicar em "Sim",
    // o contador usa o momento exato do clique.
    dataDoSim: "2027-01-20T00:00:00"
  },

  /* -------------------------------------------------------------
     SEGREDOS (easter eggs) — frasezinhas ao tocar nos escondidos.
     ------------------------------------------------------------- */
  segredos: {
    // Abacaxi escondido na floresta do contador.
    abacaxi: "Achou o abacaxi! 🍍 Doce com salgado, igual à gente.",
    // Lacinho roxo com caveirinha, na seção da playlist.
    kuromi: "Um lacinho fofo e um pouquinho do mal… a sua cara 🎀💀",
    // Chocolate escondido perto da carta.
    chocolate: "Um chocolate pra acompanhar a leitura 🍫 (o de verdade eu levo pessoalmente)."
  },

  /* -------------------------------------------------------------
     RODAPÉ
     ------------------------------------------------------------- */
  rodape: "Feito pelo seu sol, para a minha lua · apapacho"
};
