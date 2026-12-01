/** Clases neutras compartidas por todas las categorías. */
export interface Paleta {
  text: string;
  bg: string;
  border: string;
}

const PALETA_NEUTRA: Paleta = {
  text: 'text-zinc-300',
  bg: 'bg-white/5',
  border: 'border-zinc-800',
};

export function paletaCategoria(_slug?: string | null): Paleta {
  return PALETA_NEUTRA;
}
