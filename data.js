// projeto X — knowledge graph dataset
// Six clusters from the Trello board. Each node is a knowledge point (card title, made objective).

window.GRAPH_DATA = (() => {
  const clusters = [
    { id: "concepts",   label: "CONCEITOS & TEORIAS",   short: "CONCEITOS",  hue: 18,  accent: "#E89A6B" },
    { id: "frameworks", label: "FRAMEWORKS",            short: "FRAMEWORKS", hue: 195, accent: "#6FB8C9" },
    { id: "tedx",       label: "TEDx & OUTROS",         short: "TEDx",       hue: 45,  accent: "#D4B36A" },
    { id: "learning",   label: "LEARNING HOW TO LEARN", short: "LEARNING",   hue: 130, accent: "#7BB07A" },
    { id: "ai",         label: "AI BIBLIOTECA",         short: "AI",         hue: 270, accent: "#9C82C7" },
    { id: "sites",      label: "SITES & APPs",          short: "SITES",      hue: 335, accent: "#C77F95" },
  ];

  const nodes = [
    // CONCEITOS & TEORIAS
    { id: "c01", c: "concepts", label: "Escala de Direcionamento", note: "Modelo para vendas — direção do esforço comercial." },
    { id: "c02", c: "concepts", label: "The Copy Rule",           note: "Regra de copywriting aprendida com o melhor copywriter." },
    { id: "c03", c: "concepts", label: "Non-Deterministic Workflows", note: "Quando usar fluxo não-determinístico vs. determinístico." },
    { id: "c04", c: "concepts", label: "Três Anéis de Renzulli",   note: "Modelo de superdotação: habilidade, criatividade, comprometimento." },
    { id: "c05", c: "concepts", label: "Liderança por Contexto",   note: "Liderar pelo contexto, não pelo controle." },
    { id: "c06", c: "concepts", label: "Velocidade do Aprendizado", note: "Dan Shipper — velocidade de aprendizado = velocidade de progresso." },
    { id: "c07", c: "concepts", label: "Liderança · Ram Charan",   note: "Como ser um bom líder, por Ram Charan." },
    { id: "c08", c: "concepts", label: "Ubuntu",                   note: "Filosofia: eu sou porque nós somos." },
    { id: "c09", c: "concepts", label: "Pensamento Computacional", note: "Decomposição, abstração, padrões, algoritmos." },
    { id: "c10", c: "concepts", label: "Mindful CBT",              note: "Terapia cognitivo-comportamental com atenção plena." },
    { id: "c11", c: "concepts", label: "Inovação & Moonshots",     note: "Tese de pensamento 10x." },
    { id: "c12", c: "concepts", label: "10 Escolas da Estratégia", note: "Compilação de Mintzberg no Safari da Estratégia." },
    { id: "c13", c: "concepts", label: "Arquitetura Organizacional", note: "Design da organização como sistema." },
    { id: "c14", c: "concepts", label: "Fases de Piaget",          note: "Sensório-motor · pré-operacional · operacional · lógico-formal." },

    // FRAMEWORKS
    { id: "f01", c: "frameworks", label: "Reclamação vs Prompt Eng.", note: "Allie Miller — passar da reclamação ao prompt." },
    { id: "f02", c: "frameworks", label: "WAT — Workflow · Agent · Tools", note: "Três camadas de produtos com IA." },
    { id: "f03", c: "frameworks", label: "LLM Second Brain",        note: "Construir um segundo cérebro com LLM." },
    { id: "f04", c: "frameworks", label: "CPEM · Diagnóstico de Produto", note: "Frame para diagnosticar produto." },
    { id: "f05", c: "frameworks", label: "Criteria of Impact Startups", note: "Vox Capital — critérios de impacto." },
    { id: "f06", c: "frameworks", label: "Blocks — obstáculos",     note: "O que está no caminho do problema?" },
    { id: "f07", c: "frameworks", label: "Prática Deliberada",      note: "Aprender uma habilidade de forma estruturada." },
    { id: "f08", c: "frameworks", label: "Data Storytelling",       note: "Método Pudding para storytelling com dados." },
    { id: "f09", c: "frameworks", label: "Flaps Team Building",     note: "Modelo Flaps para times." },

    // TEDx + OUTROS
    { id: "t01", c: "tedx", label: "Your Parents Are Your Karma",  note: "Yogananda — insight espiritual sobre família." },
    { id: "t02", c: "tedx", label: "The Universe Isn't Real",      note: "Tom Biyel · Nobel — a realidade não é o que parece." },
    { id: "t03", c: "tedx", label: "Donut Economics",              note: "Modelo econômico circular." },
    { id: "t04", c: "tedx", label: "Build & Sell · Claude Code",   note: "Curso 10h — construir e vender com Claude Code." },
    { id: "t05", c: "tedx", label: "Is Reality Real?",             note: "Investigação sobre a natureza da realidade." },
    { id: "t06", c: "tedx", label: "Post-Labor Economy",           note: "Reset econômico de uma vez na vida." },
    { id: "t07", c: "tedx", label: "Top 6 AI Trends · 2026",       note: "Tendências de IA suportadas por dados." },
    { id: "t08", c: "tedx", label: "Alex Hormozi",                 note: "Vídeo que você acha quando mais precisa." },
    { id: "t09", c: "tedx", label: "Podemos ser o que queremos?",  note: "Lúcia Helena Galvão — possibilidade." },
    { id: "t10", c: "tedx", label: "Team Flow · Rian Doris",       note: "Estado de flow coletivo." },
    { id: "t11", c: "tedx", label: "Peak — Master Anything",       note: "Como dominar qualquer coisa." },
    { id: "t12", c: "tedx", label: "Truth About Manipulation",     note: "A verdade sobre manipulação." },
    { id: "t13", c: "tedx", label: "Seven Hermetic Principles",    note: "Os sete princípios herméticos." },
    { id: "t14", c: "tedx", label: "Connected Universe",           note: "Nassim Haramein — ciência da conexão." },

    // LEARNING HOW TO LEARN
    { id: "l01", c: "learning", label: "Como eu aprendo · projetoX", note: "Mapa pessoal do processo de aprendizagem." },
    { id: "l02", c: "learning", label: "Schema Fit",                note: "Encaixar esquemas mentais para compreender." },
    { id: "l03", c: "learning", label: "Técnica Feynman",           note: "Ensinar para aprender." },
    { id: "l04", c: "learning", label: "RAIL · Justin Song",        note: "Recognize · Allow · Investigate · Learn." },
    { id: "l05", c: "learning", label: "Metacognição",              note: "Pensar sobre o próprio pensar." },
    { id: "l06", c: "learning", label: "Habilidades Cognitivas",    note: "Memória · atenção · foco · raciocínio · imaginação." },
    { id: "l07", c: "learning", label: "CPA Learning",              note: "Concrete · Pictorial · Abstract." },
    { id: "l08", c: "learning", label: "Marcha Psicológica",        note: "Quando você muda de assunto." },
    { id: "l09", c: "learning", label: "Dunning-Kruger",            note: "Cornell · 1999 — viés de auto-avaliação." },
    { id: "l10", c: "learning", label: "Aprendizagem Significativa", note: "Nova informação ancorada na pré-existente." },
    { id: "l11", c: "learning", label: "Basic Association",         note: "(SB) — associação básica." },
    { id: "l12", c: "learning", label: "FAST Method",               note: "(SB) Forget · Active · State · Teach." },
    { id: "l13", c: "learning", label: "3M Model",                  note: "(SB) Mindset · Mechanics · Motivation." },

    // AI BIBLIOTECA
    { id: "a01", c: "ai", label: "Ferramentas AI",        note: "Curadoria de ferramentas." },
    { id: "a02", c: "ai", label: "Acards · AI Actors",    note: "Atores de IA." },
    { id: "a03", c: "ai", label: "Runway",                note: "Modelos generativos de mundo." },
    { id: "a04", c: "ai", label: "Midjourney",            note: "Geração de imagens via IA." },
    { id: "a05", c: "ai", label: "Adapta",                note: "Escola de adaptabilidade." },
    { id: "a06", c: "ai", label: "Consensus.ai",          note: "Busca em artigos científicos." },
    { id: "a07", c: "ai", label: "10Web",                 note: "Criador de site com IA." },
    { id: "a08", c: "ai", label: "LinkedCRM",             note: "Vendas via LinkedIn." },

    // SITES & APPs
    { id: "s01", c: "sites", label: "DailyRemote",         note: "Scrape de vagas remotas." },
    { id: "s02", c: "sites", label: "DatavizProject",      note: "Biblioteca de visualizações." },
    { id: "s03", c: "sites", label: "up.scale.media",      note: "Melhorar qualidade de imagem." },
    { id: "s04", c: "sites", label: "remo.co",             note: "Dinâmicas online — Strategic Inception." },
    { id: "s05", c: "sites", label: "Liberating Structures", note: "Catálogo de dinâmicas." },
    { id: "s06", c: "sites", label: "FutureMe",            note: "Carta para o eu do futuro." },
    { id: "s07", c: "sites", label: "PipeLearn",           note: "Livros em micro-aulas." },
    { id: "s08", c: "sites", label: "Jitsi",               note: "Vídeo-conferência livre." },
    { id: "s09", c: "sites", label: "MeetHub",             note: "Mentoria por hora." },
    { id: "s10", c: "sites", label: "Powtoon",             note: "Vídeos animados." },
    { id: "s11", c: "sites", label: "Feedz",               note: "Software de OKR." },
    { id: "s12", c: "sites", label: "Dribbble",            note: "Comunidade de design." },
    { id: "s13", c: "sites", label: "FlapsModel",          note: "Repensando gestão e liderança." },
    { id: "s14", c: "sites", label: "Paradigma Education", note: "Educação aberta." },
  ];

  // Links — intra-cluster spines + cross-cluster bridges that capture how ideas relate.
  const L = (a, b, strong = false) => ({ s: a, t: b, k: strong ? 1.0 : 0.55 });
  const links = [
    // Intra-cluster: light spines so each cluster pulls together
    ...chain("concepts",   ["c01","c02","c03","c11","c12","c13","c05","c07","c04","c06","c09","c14","c10","c08"]),
    ...chain("frameworks", ["f01","f02","f03","f04","f05","f06","f07","f08","f09"]),
    ...chain("tedx",       ["t01","t05","t02","t14","t13","t12","t11","t10","t08","t07","t04","t03","t06","t09"]),
    ...chain("learning",   ["l01","l02","l03","l05","l06","l07","l04","l08","l09","l10","l11","l12","l13"]),
    ...chain("ai",         ["a01","a02","a03","a04","a06","a05","a07","a08"]),
    ...chain("sites",      ["s01","s02","s03","s05","s04","s06","s07","s08","s09","s10","s11","s12","s13","s14"]),

    // Cross-cluster bridges — knowledge connecting across domains
    L("c06","l01",true),  // velocidade aprendizado <-> como aprendo
    L("c06","l03"),       // velocidade <-> feynman
    L("c09","f02"),       // pensamento computacional <-> WAT
    L("c03","f02",true),  // non-deterministic <-> WAT
    L("c11","t07"),       // moonshots <-> AI trends
    L("c13","f09"),       // arquitetura org <-> flaps
    L("f03","a01",true),  // LLM second brain <-> ferramentas AI
    L("f03","c09"),       // LLM second brain <-> pensamento computacional
    L("f07","l03",true),  // prática deliberada <-> feynman
    L("f07","l13"),       // prática deliberada <-> 3M
    L("l01","l03"),       // como aprendo <-> feynman
    L("l01","l10"),       // como aprendo <-> significativa
    L("l02","l10",true),  // schema fit <-> significativa
    L("l09","l05"),       // dunning <-> metacog
    L("l05","l04"),       // metacog <-> RAIL
    L("t11","f07"),       // peak <-> prática deliberada
    L("t10","f09"),       // team flow <-> flaps
    L("t14","t02"),       // connected universe <-> isn't real
    L("t13","c08"),       // hermetic <-> ubuntu
    L("a03","a04"),       // runway <-> midjourney
    L("a01","s02"),       // ferramentas AI <-> dataviz
    L("a06","l01"),       // consensus <-> aprendo
    L("s05","s09"),       // liberating <-> meethub
    L("s05","t10"),       // liberating <-> team flow
    L("s13","c13"),       // flapsmodel <-> arquitetura org
    L("s07","l03"),       // pipelearn <-> feynman
    L("s14","l01"),       // paradigma <-> aprendo
    L("c12","c13"),       // 10 escolas <-> arquitetura
    L("c02","f08"),       // copy rule <-> data storytelling
    L("t04","a01"),       // claude code <-> ferramentas AI
    L("t04","f02"),       // claude code <-> WAT
    L("f01","t04"),       // prompt eng <-> claude code
    L("f04","f05"),       // CPEM <-> impact criteria
    L("c14","l07"),       // piaget <-> CPA
    L("c14","l06"),       // piaget <-> habilidades cog
    L("c10","l05"),       // mindful CBT <-> metacog
  ];

  function chain(clusterId, ids) {
    const out = [];
    for (let i = 0; i < ids.length - 1; i++) out.push(L(ids[i], ids[i+1]));
    // also link a few back for denser cluster
    if (ids.length > 3) out.push(L(ids[0], ids[Math.floor(ids.length/2)]));
    if (ids.length > 5) out.push(L(ids[2], ids[ids.length-2]));
    return out;
  }

  return { clusters, nodes, links };
})();
