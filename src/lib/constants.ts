import type { EstadoPublicacion } from '../types/editorial';

export const STORAGE_KEY = 'kernelpress:estados:v1';

export const ESTADOS: EstadoPublicacion[] = ['publicado', 'en_revision', 'borrador', 'archivado'];

export const ETIQUETA_ESTADO: Record<EstadoPublicacion, string> = {
  publicado: 'Publicado',
  en_revision: 'En revisión',
  borrador: 'Borrador',
  archivado: 'Archivado',
};

export const SITIO = {
  nombre: 'KernelPress',
  descripcion: 'Portal editorial sobre Linux, distribuciones, shells, escritorios y herramientas de terminal.',
};
