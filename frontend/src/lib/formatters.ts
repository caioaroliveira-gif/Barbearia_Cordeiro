const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarMoeda(valor: number | string): string {
  return formatadorMoeda.format(Number(valor) || 0);
}

export function formatarDataHora(iso: string): string {
  const [data, hora] = iso.split("T");
  if (!data || !hora) return iso;
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano} às ${hora.slice(0, 5)}`;
}

export function extrairHora(iso: string): string {
  const [, hora] = iso.split("T");
  return hora ? hora.slice(0, 5) : iso;
}