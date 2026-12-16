// Limpeza determinística do que o cliente digita (não depende da IA acertar).

// Unidade de peso digitada errada depois de um número: "10kl", "10 kgs", "15 gk", "7 klg"…
// → "10kg". Só mexe quando vem colada/depois de um número, e nunca em unidade válida (ml, mg, g, cm).
const _RE_KG_ERRADO = /(\d+(?:[.,]\d+)?)\s*(?:k\s+g|kgs|kgg|kkg|kls?|klg|kgl|kq|qg|gk|kh|kj|kilu|killos?|klos?|quilho|kuilos?|quilu)(?![a-zà-ú0-9])/gi;
function corrigirPeso(texto) {
  return String(texto || "").replace(_RE_KG_ERRADO, "$1kg");
}

// Resposta da pesquisa (NPS) sem emojis nem formatação, pra sobrar só o número: "10😍👏" → "10",
// "🔟" → "10", "1️⃣0️⃣" → "10", "*9* ❤️" → "9". O emoji vira quebra de linha porque também
// serve de separador entre a nota e o comentário ("10 ❤️ adorei").
function limparRespostaNps(texto) {
  return String(texto || "")
    .replace(/🔟/gu, "10")
    .replace(/[\uFE0F\u20E3\u200D*_~]/gu, "")
    .replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{1F1E6}-\u{1F1FF}]+/gu, "\n")
    .replace(/[ \t]*\n\s*/g, "\n")
    .trim();
}

// Dia da semana das datas citadas pelo cliente, calculado aqui porque a IA erra de cabeça (ex.:
// disse que 13/01/2027, uma quarta, era terça). Devolve uma nota pra anexar à mensagem, ou "".
// Data sem ano = próxima ocorrência. "3/4 comp" (dose) não é data: sem "dia" antes nem ano,
// só vale com o mês em 2 dígitos.
const _MESES = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const _SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
function notaDiasDaSemana(texto, agora = new Date()) {
  const t = String(texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const [anoHoje, mesHoje, diaHoje] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza" }).format(agora).split("-").map(Number);
  const hoje = Date.UTC(anoHoje, mesHoje - 1, diaHoje);
  const achadas = new Map();
  const incluir = (dia, mes, ano) => {
    let a = ano ? Number(ano) : anoHoje;
    if (a < 100) a += 2000;
    if (!ano && Date.UTC(a, mes - 1, dia) < hoje) a++;
    const d = new Date(Date.UTC(a, mes - 1, dia));
    if (d.getUTCMonth() !== mes - 1 || d.getUTCDate() !== dia) return; // 31/02 etc.
    achadas.set(`${String(dia).padStart(2, "0")}/${String(mes).padStart(2, "0")}/${a}`, _SEMANA[d.getUTCDay()]);
  };
  for (const m of t.matchAll(/(\bdia\s+)?(?<![\d\/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d\/])/g)) {
    if (m[1] || m[4] || m[3].length === 2) incluir(Number(m[2]), Number(m[3]), m[4]);
  }
  for (const m of t.matchAll(new RegExp("\\b(\\d{1,2})\\s+de\\s+(" + _MESES.join("|") + ")(?:\\s+(?:de\\s+)?(\\d{4}))?", "g"))) {
    incluir(Number(m[1]), _MESES.indexOf(m[2]) + 1, m[3]);
  }
  if (!achadas.size) return "";
  return "\n(Nota do sistema, não mencione: " + [...achadas].map(([d, s]) => `${d} é ${s}`).join("; ") + ".)";
}

module.exports = { corrigirPeso, limparRespostaNps, notaDiasDaSemana };
