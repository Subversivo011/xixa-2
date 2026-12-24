// Datas especiais das conquistas, a partir dos dias em que a pessoa entrou ('AAAA-MM-DD', no fuso do museu).
/** Domingo de Páscoa do ano (calendário gregoriano, algoritmo de Meeus). */
export function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return Date.UTC(ano, Math.floor(n / 31) - 1, (n % 31) + 1);
}
/** De sábado a terça: 50 a 47 dias antes da Páscoa. */
export function ehCarnaval(dia) {
  const faltam = Math.round((pascoa(Number(dia.slice(0, 4))) - Date.parse(dia + 'T00:00:00Z')) / 864e5);
  return faltam >= 47 && faltam <= 50;
}
export function datasEspeciais(dias) {
  const L = dias.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)), tem = (f) => (L.some(f) ? 1 : 0), em = (...md) => tem((d) => md.includes(d.slice(5)));
  return { data_natal: em('12-24', '12-25'), data_finados: em('11-02'), data_11_setembro: em('09-11'), data_aniversario: tem((d) => d.slice(5, 7) === '11'), data_carnaval: tem(ehCarnaval) };
}
