/**
 * Capa de servicio: simula una API externa leyendo un único JSON estructurado.
 * Resuelve las relaciones por ID/slug y calcula métricas del catálogo.
 */
import datos from '../data/editorial-api.json';
import type {
  Articulo,
  ArticuloHidratado,
  ArticuloResumen,
  Autor,
  Categoria,
  EditorialApiResponse,
  Estadisticas,
  OverridesEstado,
  Serie,
  Tag,
} from '../types/editorial';

const api = datos as unknown as EditorialApiResponse;

function indicePorId<T extends { id: string }>(lista: T[]): Map<string, T> {
  return new Map(lista.map((item) => [item.id, item]));
}

function indicePorSlug<T extends { slug: string }>(lista: T[]): Map<string, T> {
  return new Map(lista.map((item) => [item.slug, item]));
}

const autoresPorId = indicePorId(api.autores);
const autoresPorSlug = indicePorSlug(api.autores);
const categoriasPorId = indicePorId(api.categorias);
const categoriasPorSlug = indicePorSlug(api.categorias);
const etiquetasPorId = indicePorId(api.etiquetas);
const etiquetasPorSlug = indicePorSlug(api.etiquetas);
const seriesPorId = indicePorId(api.series);
const seriesPorSlug = indicePorSlug(api.series);
const articulosPorId = indicePorId(api.articulos);
const articulosPorSlug = indicePorSlug(api.articulos);

function estadoEfectivo(articulo: Articulo, overrides?: OverridesEstado) {
  return overrides?.[articulo.id] ?? articulo.estado;
}

function resolucion<T>(mapa: Map<string, T>, id: string, entidad: string): T {
  const valor = mapa.get(id);
  if (!valor) throw new Error(`Referencia rota: ${entidad} "${id}"`);
  return valor;
}

function resumen(articulo: Articulo, overrides?: OverridesEstado, motivo?: string): ArticuloResumen {
  const autor = resolucion(autoresPorId, articulo.autorId, 'autor');
  const categoria = resolucion(categoriasPorId, articulo.categoriaId, 'categoría');
  return {
    id: articulo.id,
    slug: articulo.slug,
    titulo: articulo.titulo,
    extracto: articulo.extracto,
    fechaPublicacion: articulo.fechaPublicacion,
    tiempoLectura: articulo.tiempoLectura,
    estado: estadoEfectivo(articulo, overrides),
    autor: { slug: autor.slug, nombre: autor.nombre, avatar: autor.avatar },
    categoria: {
      slug: categoria.slug,
      nombre: categoria.nombre,
      color: categoria.color,
      iconKey: categoria.iconKey,
    },
    etiquetas: articulo.etiquetaIds
      .map((id) => resolucion(etiquetasPorId, id, 'etiqueta'))
      .map((tag) => ({ slug: tag.slug, nombre: tag.nombre, iconKey: tag.iconKey })),
    motivoRelacion: motivo,
  };
}

function razonCompartida(a: Articulo, b: Articulo): string | undefined {
  const razones: string[] = [];
  if (a.categoriaId === b.categoriaId) {
    razones.push(`Categoría: ${resolucion(categoriasPorId, a.categoriaId, 'categoría').nombre}`);
  }
  const compartidas = a.etiquetaIds
    .filter((id) => b.etiquetaIds.includes(id))
    .map((id) => resolucion(etiquetasPorId, id, 'etiqueta').nombre);
  if (compartidas.length > 0) {
    razones.push(`Etiqueta: ${compartidas.slice(0, 2).join(', ')}`);
  }
  return razones.join(' · ') || undefined;
}

/** Hidrata un artículo: autor, categoría, etiquetas, serie con capítulos y relacionados. */
export function hidratarArticulo(articulo: Articulo, overrides?: OverridesEstado): ArticuloHidratado {
  const autor = resolucion(autoresPorId, articulo.autorId, 'autor');
  const categoria = resolucion(categoriasPorId, articulo.categoriaId, 'categoría');
  const etiquetas = articulo.etiquetaIds.map((id) => resolucion(etiquetasPorId, id, 'etiqueta'));

  let serie: ArticuloHidratado['serie'] = null;
  if (articulo.serieId) {
    const s = resolucion(seriesPorId, articulo.serieId, 'serie');
    const capitulos = s.articuloIds
      .map((id) => resolucion(articulosPorId, id, 'artículo'))
      .sort((a, b) => (a.ordenEnSerie ?? 0) - (b.ordenEnSerie ?? 0))
      .map((capitulo) => ({
        orden: capitulo.ordenEnSerie ?? 0,
        slug: capitulo.slug,
        titulo: capitulo.titulo,
        actual: capitulo.id === articulo.id,
      }));
    const indice = capitulos.findIndex((capitulo) => capitulo.actual);
    serie = {
      id: s.id,
      slug: s.slug,
      titulo: s.titulo,
      descripcion: s.descripcion,
      iconKey: s.iconKey,
      capitulos,
      anterior: indice > 0 ? { slug: capitulos[indice - 1].slug, titulo: capitulos[indice - 1].titulo } : null,
      siguiente:
        indice >= 0 && indice < capitulos.length - 1
          ? { slug: capitulos[indice + 1].slug, titulo: capitulos[indice + 1].titulo }
          : null,
    };
  }

  const relacionados = articulo.articulosRelacionadosIds
    .map((id) => resolucion(articulosPorId, id, 'artículo relacionado'))
    .map((otro) => resumen(otro, overrides, razonCompartida(articulo, otro)));

  return {
    ...articulo,
    estado: estadoEfectivo(articulo, overrides),
    autor,
    categoria,
    etiquetas,
    serie,
    relacionados,
  };
}

function ordenarPorFecha(lista: Articulo[]): Articulo[] {
  return [...lista].sort((a, b) => b.fechaPublicacion.localeCompare(a.fechaPublicacion));
}

/* ---------------------------- API pública ---------------------------- */

export function getAutores(): Autor[] {
  return api.autores;
}

export function getAutorBySlug(slug: string): Autor | undefined {
  return autoresPorSlug.get(slug);
}

export function getCategorias(): Categoria[] {
  return api.categorias;
}

export function getCategoriaBySlug(slug: string): Categoria | undefined {
  return categoriasPorSlug.get(slug);
}

export function getTags(): Tag[] {
  return api.etiquetas;
}

export function getTagBySlug(slug: string): Tag | undefined {
  return etiquetasPorSlug.get(slug);
}

export function getSeries(): Serie[] {
  return api.series;
}

export function getSerieBySlug(slug: string): Serie | undefined {
  return seriesPorSlug.get(slug);
}

export function getArticulos(overrides?: OverridesEstado): Articulo[] {
  return ordenarPorFecha(api.articulos).map((articulo) => ({
    ...articulo,
    estado: estadoEfectivo(articulo, overrides),
  }));
}

export function getArticuloBySlug(slug: string, overrides?: OverridesEstado): Articulo | undefined {
  const articulo = articulosPorSlug.get(slug);
  return articulo ? { ...articulo, estado: estadoEfectivo(articulo, overrides) } : undefined;
}

export function getArticulosHidratados(overrides?: OverridesEstado): ArticuloHidratado[] {
  return ordenarPorFecha(api.articulos).map((articulo) => hidratarArticulo(articulo, overrides));
}

export function getArticuloHidratado(slug: string, overrides?: OverridesEstado): ArticuloHidratado | undefined {
  const articulo = articulosPorSlug.get(slug);
  return articulo ? hidratarArticulo(articulo, overrides) : undefined;
}

export function getArticulosPorAutor(autorId: string, overrides?: OverridesEstado): Articulo[] {
  return getArticulos(overrides).filter((articulo) => articulo.autorId === autorId);
}

export function getArticulosPorCategoria(categoriaSlug: string, overrides?: OverridesEstado): Articulo[] {
  const categoria = categoriasPorSlug.get(categoriaSlug);
  return categoria ? getArticulos(overrides).filter((a) => a.categoriaId === categoria.id) : [];
}

export function getArticulosPorTag(tagSlug: string, overrides?: OverridesEstado): Articulo[] {
  const tag = etiquetasPorSlug.get(tagSlug);
  return tag ? getArticulos(overrides).filter((a) => a.etiquetaIds.includes(tag.id)) : [];
}

export function getArticulosDeSerie(serieSlug: string, overrides?: OverridesEstado): Articulo[] {
  const serie = seriesPorSlug.get(serieSlug);
  if (!serie) return [];
  return serie.articuloIds
    .map((id) => resolucion(articulosPorId, id, 'artículo'))
    .sort((a, b) => (a.ordenEnSerie ?? 0) - (b.ordenEnSerie ?? 0))
    .map((articulo) => ({ ...articulo, estado: estadoEfectivo(articulo, overrides) }));
}

export function getCapitulosDeSerie(serieId: string): Articulo[] {
  const serie = resolucion(seriesPorId, serieId, 'serie');
  return serie.articuloIds
    .map((id) => resolucion(articulosPorId, id, 'artículo'))
    .sort((a, b) => (a.ordenEnSerie ?? 0) - (b.ordenEnSerie ?? 0));
}

export function getOpcionesFiltros() {
  return {
    categorias: api.categorias.map(({ slug, nombre }) => ({ slug, nombre })),
    autores: api.autores.map(({ slug, nombre }) => ({ slug, nombre })),
    etiquetas: api.etiquetas.map(({ slug, nombre }) => ({ slug, nombre })),
    series: api.series.map(({ slug, titulo }) => ({ slug, titulo })),
  };
}

export function getEstadisticas(overrides?: OverridesEstado): Estadisticas {
  const articulos = api.articulos.map((articulo) => estadoEfectivo(articulo, overrides));
  const serieActiva = (serie: Serie) =>
    serie.articuloIds.some((id) => {
      const articulo = articulosPorId.get(id);
      return articulo && estadoEfectivo(articulo, overrides) === 'publicado';
    });
  return {
    total: articulos.length,
    publicados: articulos.filter((e) => e === 'publicado').length,
    enRevision: articulos.filter((e) => e === 'en_revision').length,
    borradores: articulos.filter((e) => e === 'borrador').length,
    archivados: articulos.filter((e) => e === 'archivado').length,
    destacados: api.articulos.filter((a) => a.destacado).length,
    seriesActivas: api.series.filter(serieActiva).length,
    autores: api.autores.length,
    categorias: api.categorias.length,
    etiquetas: api.etiquetas.length,
  };
}

/** Datos mínimos para sincronizar estados en cliente. */
export function getCatalogoCliente(): Array<{ id: string; estado: string }> {
  return api.articulos.map(({ id, estado }) => ({ id, estado }));
}
