/** Tipos del catálogo editorial de KernelPress. */

export type EstadoPublicacion = 'publicado' | 'en_revision' | 'borrador' | 'archivado';

export interface Autor {
  id: string;
  slug: string;
  nombre: string;
  rol: string;
  bio: string;
  avatar: string;
  especialidad: string;
  iconKey?: string;
}

export interface Categoria {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string;
  color: string;
  iconKey?: string;
}

export interface Tag {
  id: string;
  slug: string;
  nombre: string;
  iconKey?: string;
}

export interface Serie {
  id: string;
  slug: string;
  titulo: string;
  descripcion: string;
  articuloIds: string[];
  iconKey?: string;
}

export type BloqueContenido =
  | { tipo: 'parrafo'; texto: string }
  | { tipo: 'titulo'; nivel: 2 | 3; texto: string }
  | { tipo: 'terminal'; titulo?: string; comandos: string[] }
  | { tipo: 'lista'; items: string[] }
  | { tipo: 'nota'; texto: string };

export interface Articulo {
  id: string;
  slug: string;
  titulo: string;
  extracto: string;
  contenido: BloqueContenido[];
  fechaPublicacion: string;
  tiempoLectura: number;
  autorId: string;
  categoriaId: string;
  etiquetaIds: string[];
  serieId?: string | null;
  ordenEnSerie?: number | null;
  articulosRelacionadosIds: string[];
  estado: EstadoPublicacion;
  destacado: boolean;
}

export interface EditorialApiResponse {
  autores: Autor[];
  categorias: Categoria[];
  etiquetas: Tag[];
  series: Serie[];
  articulos: Articulo[];
}

export type OverridesEstado = Record<string, EstadoPublicacion>;

export interface ArticuloResumen {
  id: string;
  slug: string;
  titulo: string;
  extracto: string;
  fechaPublicacion: string;
  tiempoLectura: number;
  estado: EstadoPublicacion;
  autor: Pick<Autor, 'slug' | 'nombre' | 'avatar'>;
  categoria: Pick<Categoria, 'slug' | 'nombre' | 'color' | 'iconKey'>;
  etiquetas: Pick<Tag, 'slug' | 'nombre' | 'iconKey'>[];
  motivoRelacion?: string;
}

export interface CapituloSerie {
  orden: number;
  slug: string;
  titulo: string;
  actual: boolean;
}

export interface SerieHidratada {
  id: string;
  slug: string;
  titulo: string;
  descripcion: string;
  iconKey?: string;
  capitulos: CapituloSerie[];
  anterior: { slug: string; titulo: string } | null;
  siguiente: { slug: string; titulo: string } | null;
}

export interface ArticuloHidratado extends Articulo {
  autor: Autor;
  categoria: Categoria;
  etiquetas: Tag[];
  serie: SerieHidratada | null;
  relacionados: ArticuloResumen[];
}

export interface Estadisticas {
  total: number;
  publicados: number;
  enRevision: number;
  borradores: number;
  archivados: number;
  destacados: number;
  seriesActivas: number;
  autores: number;
  categorias: number;
  etiquetas: number;
}
