import type { EstadoPublicacion } from '../types/editorial';

/** Normaliza texto para búsquedas: minúsculas, sin acentos y sin puntuación ruidosa. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const FORMATEADOR_FECHA = new Intl.DateTimeFormat('es-ES', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export function formatearFecha(iso: string): string {
  return FORMATEADOR_FECHA.format(new Date(iso));
}

export function formatearFechaCorta(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

export function pluralizar(conteo: number, singular: string, plural: string): string {
  return conteo === 1 ? singular : plural;
}

export function minutosLectura(minutos: number): string {
  return `${minutos} min de lectura`;
}

export function estadoPorDefecto(estado: EstadoPublicacion | undefined): EstadoPublicacion {
  return estado ?? 'borrador';
}
