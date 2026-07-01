// ============================================================
// Dados zerados — preview limpa. Estrutura preservada para os
// componentes continuarem renderizando sem erros.
// ============================================================

export const kpis = {
  receitaMes: 0,
  lucroLiquido: 0,
  gastosMes: 0,
  assinaturasAtivas: 0,
  totalVendas: 0,
  conversaoCampanhas: 0,
  funcionariosAtivos: 9,
  crescimentoSeguidores: 0,
};

export const receitaPorPlataforma = [
  { name: "Privacy", value: 0 },
  { name: "OnlyFans", value: 0 },
  { name: "FatalFans", value: 0 },
  { name: "CloseFans", value: 0 },
  { name: "Telegram", value: 0 },
  { name: "Outros", value: 0 },
];

const MESES = [
  "Jul/25",
  "Ago/25",
  "Set/25",
  "Out/25",
  "Nov/25",
  "Dez/25",
  "Jan/26",
  "Fev/26",
  "Mar/26",
  "Abr/26",
  "Mai/26",
  "Jun/26",
];
const MESES_CURTOS = ["Dez", "Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];

export const receitaMensal = MESES.map((mes) => ({
  mes,
  receita: 0,
  gastos: 0,
  lucro: 0,
  margem: 0,
}));

const CAT_RECEITA = [
  "Assinaturas",
  "Chat — Disparos",
  "Chat — Lista VIP",
  "Chat — Outros",
  "Chat — Sexting (Luciana)",
  "Feed",
  "Gorjetas",
  "Mensagens",
  "Outros",
] as const;
export const receitaPorMesCategoria = MESES_CURTOS.map((mes) => {
  const row: Record<string, number | string> = { mes };
  CAT_RECEITA.forEach((c) => (row[c] = 0));
  row.total = 0;
  return row as { mes: string; total: number } & Record<(typeof CAT_RECEITA)[number], number>;
});

const CAT_GASTOS = [
  "Funcionários",
  "Marketing",
  "Tráfego Pago",
  "Equipamentos",
  "Estúdio",
  "Assinaturas",
  "Contabilidade",
  "Jurídico",
  "Internet",
  "Energia",
  "Transporte",
  "Alimentação",
  "Viagens",
  "Outros",
] as const;
export const gastosPorMesCategoria = MESES_CURTOS.map((mes) => {
  const row: Record<string, number | string> = { mes };
  CAT_GASTOS.forEach((c) => (row[c] = 0));
  row.total = 0;
  return row as { mes: string; total: number } & Record<(typeof CAT_GASTOS)[number], number>;
});

export const comparativoPeriodos = [
  { mes: "Mai/26", valor: 0, delta: null as number | null },
  { mes: "Abr/26", valor: 0, delta: 0 },
  { mes: "Mar/26", valor: 0, delta: 0 },
];

export const receitas: {
  id: number;
  data: string;
  plataforma: string;
  categoria: string;
  bruto: number;
  taxa: number;
  liquido: number;
  metodo: string;
  obs: string;
}[] = [];

export const categoriasGastos = [
  "Funcionários",
  "Marketing",
  "Tráfego Pago",
  "Equipamentos",
  "Estúdio",
  "Assinaturas",
  "Contabilidade",
  "Jurídico",
  "Internet",
  "Energia",
  "Transporte",
  "Alimentação",
  "Viagens",
  "Outros",
] as const;

export const gastos: {
  id: number;
  data: string;
  categoria: string;
  descricao: string;
  valor: number;
  forma: string;
  responsavel: string;
  status: string;
}[] = [];

export const assinaturas: {
  id: number;
  nome: string;
  empresa: string;
  valor: number;
  renovacao: string;
  cartao: string;
  responsavel: string;
  categoria: string;
  status: string;
}[] = [];

// Eletrônicos em posse dos funcionários (cadastro real do time)
export const eletronicos: {
  id: number;
  tipo: string;
  marca: string;
  modelo: string;
  funcionario: string;
  dataEntrega: string;
  status: string;
  observacao: string;
}[] = [];

// Funcionários reais informados pelo cliente (mantidos)
export const funcionarios = [
  {
    id: 1,
    nome: "Andressa",
    cargo: "Gerente",
    redes: "Todas",
    contratacao: "2024-01-10",
    cpf: "***.***.***-01",
    telefone: "(11) 9 0000-0001",
    email: "andressa@hotmetrics.com",
    salario: 6000,
    comissao: 0,
    pix: "andressa@hotmetrics.com",
    banco: "Nubank",
    status: "Ativo",
  },
  {
    id: 2,
    nome: "Luciana",
    cargo: "Chatter",
    redes: "Privacy / Free",
    contratacao: "2024-03-05",
    cpf: "***.***.***-02",
    telefone: "(11) 9 0000-0002",
    email: "luciana@hotmetrics.com",
    salario: 0,
    comissao: 10,
    pix: "luciana@hotmetrics.com",
    banco: "Nubank",
    status: "Ativo",
  },
  {
    id: 3,
    nome: "Leonel",
    cargo: "Social Media",
    redes: "Privacy / Vibx",
    contratacao: "2024-04-12",
    cpf: "***.***.***-03",
    telefone: "(11) 9 0000-0003",
    email: "leonel@hotmetrics.com",
    salario: 2500,
    comissao: 0,
    pix: "leonel@hotmetrics.com",
    banco: "Itaú",
    status: "Ativo",
  },
  {
    id: 4,
    nome: "Bruna",
    cargo: "Social Media",
    redes: "Twitter",
    contratacao: "2024-06-18",
    cpf: "***.***.***-04",
    telefone: "(11) 9 0000-0004",
    email: "bruna@hotmetrics.com",
    salario: 2000,
    comissao: 0,
    pix: "bruna@hotmetrics.com",
    banco: "Inter",
    status: "Ativo",
  },
  {
    id: 5,
    nome: "Kleber",
    cargo: "Social Media",
    redes: "Youtube / Kwai / TikTok",
    contratacao: "2024-07-22",
    cpf: "***.***.***-05",
    telefone: "(11) 9 0000-0005",
    email: "kleber@hotmetrics.com",
    salario: 2000,
    comissao: 0,
    pix: "kleber@hotmetrics.com",
    banco: "Nubank",
    status: "Ativo",
  },
  {
    id: 6,
    nome: "Mariana",
    cargo: "Social Media / Chatter",
    redes: "Only / Free",
    contratacao: "2024-09-02",
    cpf: "***.***.***-06",
    telefone: "(11) 9 0000-0006",
    email: "mariana@hotmetrics.com",
    salario: 1500,
    comissao: 5,
    pix: "mariana@hotmetrics.com",
    banco: "Itaú",
    status: "Ativo",
  },
  {
    id: 7,
    nome: "Mateus",
    cargo: "Social Media / Chatter",
    redes: "CloseFans",
    contratacao: "2024-10-14",
    cpf: "***.***.***-07",
    telefone: "(11) 9 0000-0007",
    email: "mateus@hotmetrics.com",
    salario: 1500,
    comissao: 5,
    pix: "mateus@hotmetrics.com",
    banco: "Nubank",
    status: "Ativo",
  },
  {
    id: 8,
    nome: "Bruno",
    cargo: "Social Media / Manager",
    redes: "Instagram",
    contratacao: "2024-11-20",
    cpf: "***.***.***-08",
    telefone: "(11) 9 0000-0008",
    email: "bruno@hotmetrics.com",
    salario: 3000,
    comissao: 0,
    pix: "bruno@hotmetrics.com",
    banco: "Nubank",
    status: "Ativo",
  },
  {
    id: 9,
    nome: "Bianca",
    cargo: "Editora",
    redes: "Drive",
    contratacao: "2025-01-08",
    cpf: "***.***.***-09",
    telefone: "(11) 9 0000-0009",
    email: "bianca@hotmetrics.com",
    salario: 3000,
    comissao: 0,
    pix: "bianca@hotmetrics.com",
    banco: "Inter",
    status: "Ativo",
  },
];

export const pagamentosFuncionarios: {
  id: number;
  funcionario: string;
  competencia: string;
  salario: number;
  comissao: number;
  bonus: number;
  descontos: number;
  valor: number;
  data: string;
}[] = [];

export const plataformas = [
  {
    slug: "privacy",
    nome: "Privacy",
    receitaDia: 0,
    receitaMes: 0,
    assinantes: 0,
    novos: 0,
    cancelamentos: 0,
    ticket: 0,
    conversao: 0,
  },
  {
    slug: "onlyfans",
    nome: "OnlyFans",
    receitaDia: 0,
    receitaMes: 0,
    assinantes: 0,
    novos: 0,
    cancelamentos: 0,
    ticket: 0,
    conversao: 0,
  },
  {
    slug: "fatalfans",
    nome: "FatalFans",
    receitaDia: 0,
    receitaMes: 0,
    assinantes: 0,
    novos: 0,
    cancelamentos: 0,
    ticket: 0,
    conversao: 0,
  },
  {
    slug: "closefans",
    nome: "CloseFans",
    receitaDia: 0,
    receitaMes: 0,
    assinantes: 0,
    novos: 0,
    cancelamentos: 0,
    ticket: 0,
    conversao: 0,
  },
];

export const receitaPlataformaMensal = MESES_CURTOS.map((mes) => ({
  mes,
  Privacy: 0,
  OnlyFans: 0,
  FatalFans: 0,
  CloseFans: 0,
  Telegram: 0,
  total: 0,
}));

export const telegram = {
  membros: 0,
  entradas: 0,
  saidas: 0,
  receita: 0,
  conversao: 0,
  cliques: 0,
};

export const redes = {
  instagram: {
    seguidores: 0,
    alcance: 0,
    impressoes: 0,
    curtidas: 0,
    comentarios: 0,
    compart: 0,
    saves: 0,
    crescimento: 0,
    reels: 0,
  },
  x: { seguidores: 0, impressoes: 0, engajamento: 0, posts: 0, cliques: 0 },
  tiktok: { seguidores: 0, visualizacoes: 0, curtidas: 0, compart: 0 },
  youtube: { inscritos: 0, visualizacoes: 0, receita: 0, watch: "0 h" },
};

export const redesMensal = {
  instagram: MESES_CURTOS.map((mes) => ({
    mes,
    seguidores: 0,
    alcance: 0,
    impressoes: 0,
    curtidas: 0,
    comentarios: 0,
    compart: 0,
    salvos: 0,
    reels: 0,
  })),
  x: MESES_CURTOS.map((mes) => ({
    mes,
    seguidores: 0,
    impressoes: 0,
    engajamento: 0,
    posts: 0,
    cliques: 0,
  })),
  tiktok: MESES_CURTOS.map((mes) => ({
    mes,
    seguidores: 0,
    visualizacoes: 0,
    curtidas: 0,
    compart: 0,
  })),
  youtube: MESES_CURTOS.map((mes) => ({
    mes,
    inscritos: 0,
    visualizacoes: 0,
    receita: 0,
    watch: 0,
  })),
};

export const campanhas: {
  id: number;
  nome: string;
  objetivo: string;
  plataforma: string;
  investimento: number;
  receita: number;
  roas: number;
  cpl: number;
  cpa: number;
  responsavel: string;
}[] = [];

export const conteudoCalendario: {
  id: number;
  data: string;
  plataforma: string;
  conteudo: string;
  status: string;
  editor: string;
  social: string;
  link: string;
}[] = [];

export const bancoConteudo: {
  id: number;
  nome: string;
  tipo: string;
  data: string;
  local: string;
  fotografo: string;
  plataforma: string;
  tags: string;
}[] = [];

export const metas = [
  { area: "Instagram", meta: 0, atual: 0, unidade: "seguidores" },
  { area: "OnlyFans", meta: 0, atual: 0, unidade: "BRL" },
  { area: "Privacy", meta: 0, atual: 0, unidade: "BRL" },
  { area: "Telegram", meta: 0, atual: 0, unidade: "membros" },
  { area: "Receita total", meta: 0, atual: 0, unidade: "BRL" },
];

export type DocumentoCategoria =
  | "Empresa"
  | "Equipe"
  | "Financeiro"
  | "Jurídico"
  | "Marketing"
  | "Plataformas"
  | "Outros";

export const documentoCategorias: DocumentoCategoria[] = [
  "Empresa",
  "Equipe",
  "Financeiro",
  "Jurídico",
  "Marketing",
  "Plataformas",
  "Outros",
];

export const documentos: {
  id: number;
  nome: string;
  tipo: string;
  categoria: DocumentoCategoria;
  data: string;
  tamanho: string;
}[] = [];

export function fmtK(n: number, prefix = "", suffix = ""): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) {
    const v = (n / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `${prefix}${v}M${suffix}`;
  }
  if (abs >= 1_000) {
    const v = (n / 1_000).toFixed(1).replace(/\.0$/, "");
    return `${prefix}${v}k${suffix}`;
  }
  return `${prefix}${n.toLocaleString("pt-BR")}${suffix}`;
}

export function brl(n: number) {
  return fmtK(n, "R$");
}
export function num(n: number) {
  return fmtK(n);
}
export function pct(n: number, digits = 1) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(digits)}%`;
}

// ============ Inteligência de Conteúdo ============
export const videos: {
  id: string;
  nome: string;
  data: string;
  categoria: string;
  plataforma: string;
  modelo: string;
  duracao: string;
  tema: string;
  cenario: string;
  outfit: string;
  tipo: string;
  editor: string;
  compras: number;
  receita: number;
  ticket: number;
  cliques: number;
  conversao: number;
  tempoPrimVenda: string;
  roi: number;
}[] = [];

// ============ Comparativo mensal ============
export const comparativoFinanceiro = {
  anterior: "Maio",
  atual: "Junho",
  rows: [
    { indicador: "Receita", anterior: 0, atual: 0 },
    { indicador: "Lucro", anterior: 0, atual: 0 },
    { indicador: "Gastos", anterior: 0, atual: 0 },
    { indicador: "Ticket médio", anterior: 0, atual: 0 },
    { indicador: "Margem (%)", anterior: 0, atual: 0 },
  ],
};

export const comparativoVideos = {
  rows: [
    { indicador: "Vídeos publicados", anterior: 0, atual: 0 },
    { indicador: "Vídeos vendidos", anterior: 0, atual: 0 },
    { indicador: "Receita média por vídeo", anterior: 0, atual: 0 },
    { indicador: "Melhor vídeo (R$)", anterior: 0, atual: 0 },
    { indicador: "Conversão média (%)", anterior: 0, atual: 0 },
  ],
};

export const comparativoPlataformas = [
  "Privacy",
  "OnlyFans",
  "FatalFans",
  "CloseFans",
  "Telegram",
].map((plataforma) => ({
  plataforma,
  receitaAnt: 0,
  receitaAtual: 0,
  assinAnt: 0,
  assinAtual: 0,
  cancAnt: 0,
  cancAtual: 0,
  ticketAnt: 0,
  ticketAtual: 0,
  convAnt: 0,
  convAtual: 0,
}));

export const comparativoRedes = ["Instagram", "X", "Telegram", "TikTok", "YouTube"].map((rede) => ({
  rede,
  segAnt: 0,
  segAtual: 0,
  alcanceAnt: 0,
  alcanceAtual: 0,
  cliquesAnt: 0,
  cliquesAtual: 0,
  convAnt: 0,
  convAtual: 0,
  receitaAnt: 0,
  receitaAtual: 0,
}));

export const evolucao12Meses = MESES.map((mes) => ({ mes, receita: 0, assinantes: 0 }));

// ============ Tráfego do site ============
export const trafegoOrigens = [
  {
    origem: "Instagram",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
  {
    origem: "X",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
  {
    origem: "Telegram",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
  {
    origem: "TikTok",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
  {
    origem: "YouTube",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
  {
    origem: "Google",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
  {
    origem: "Links diretos",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
  {
    origem: "Afiliados",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
  {
    origem: "Campanhas pagas",
    cliques: 0,
    visitantes: 0,
    sessoes: 0,
    tempoMedio: "00:00",
    conversoes: 0,
    receita: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
  },
];

export const linksMaisClicados = [
  { link: "Privacy", cliques: 0, conversoes: 0, receita: 0 },
  { link: "OnlyFans", cliques: 0, conversoes: 0, receita: 0 },
  { link: "FatalFans", cliques: 0, conversoes: 0, receita: 0 },
  { link: "Telegram VIP", cliques: 0, conversoes: 0, receita: 0 },
  { link: "CloseFans", cliques: 0, conversoes: 0, receita: 0 },
];

export const funilTrafego = [
  { etapa: "Instagram (impressões)", valor: 0 },
  { etapa: "Cliques no link", valor: 0 },
  { etapa: "Visitas no site", valor: 0 },
  { etapa: "Cadastros", valor: 0 },
  { etapa: "Compras", valor: 0 },
  { etapa: "Renovações", valor: 0 },
];
