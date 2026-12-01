// Feriados nacionais brasileiros — fixos e móveis (baseados na Páscoa), calculados pra
// qualquer ano. Evita depender do modelo de IA pra "saber" datas de Carnaval/Páscoa/Corpus
// Christi (ele erra esse tipo de cálculo) e evita o dono ter que cadastrar isso todo ano.

// Algoritmo do Gauss/Meeus-Jones-Butcher pro domingo de Páscoa (calendário gregoriano).
function calcularPascoa(ano) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31); // 3 = março, 4 = abril
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(ano, mes - 1, dia));
}

function somarDias(data, dias) {
  const d = new Date(data.getTime());
  d.setUTCDate(d.getUTCDate() + dias);
  return d;
}

function ddmm(data) {
  const dd = String(data.getUTCDate()).padStart(2, "0");
  const mm = String(data.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}`;
}

// Lista completa dos feriados nacionais do ano informado: [{ data: "dd/mm", nome }].
function feriadosNacionais(ano) {
  const pascoa = calcularPascoa(ano);
  const fixos = [
    ["01/01", "Confraternização Universal"],
    ["21/04", "Tiradentes"],
    ["01/05", "Dia do Trabalho"],
    ["07/09", "Independência do Brasil"],
    ["12/10", "Nossa Senhora Aparecida"],
    ["02/11", "Finados"],
    ["15/11", "Proclamação da República"],
    ["20/11", "Dia da Consciência Negra"],
    ["25/12", "Natal"],
  ].map(([data, nome]) => ({ data, nome }));
  const moveis = [
    [somarDias(pascoa, -48), "Carnaval (segunda-feira)"],
    [somarDias(pascoa, -47), "Carnaval (terça-feira)"],
    [somarDias(pascoa, -2), "Sexta-feira Santa"],
    [somarDias(pascoa, 60), "Corpus Christi"],
  ].map(([data, nome]) => ({ data: ddmm(data), nome }));
  return [...fixos, ...moveis].sort((x, y) => {
    const [dx, mx] = x.data.split("/").map(Number);
    const [dy, my] = y.data.split("/").map(Number);
    return mx - my || dx - dy;
  });
}

// Dado "dd/mm", retorna o feriado nacional correspondente (ou null) — checa o ano informado
// e, por segurança perto da virada do ano, também o ano seguinte (ex.: 01/01 perguntado em
// dezembro deve bater com o Ano Novo do ano que vem).
function ehFeriadoNacional(ddmmStr, ano = new Date().getFullYear()) {
  return (
    feriadosNacionais(ano).find((f) => f.data === ddmmStr)
    || feriadosNacionais(ano + 1).find((f) => f.data === ddmmStr)
    || null
  );
}

module.exports = { feriadosNacionais, ehFeriadoNacional };
