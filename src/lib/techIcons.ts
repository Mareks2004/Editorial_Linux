/**
 * Mapa de logos oficiales. Los paths NO se escriben a mano: provienen de simple-icons.
 * Verificado contra simple-icons 16.x (CC0-1.0).
 */
import {
  siAlacritty,
  siArchlinux,
  siCachyos,
  siCinnamon,
  siDebian,
  siFedora,
  siFishshell,
  siGnome,
  siGnubash,
  siHyprland,
  siI3,
  siKde,
  siKitty,
  siLinux,
  siLinuxmint,
  siNeovim,
  siNixos,
  siNushell,
  siOpensuse,
  siProton,
  siSway,
  siTmux,
  siUbuntu,
  siVim,
  siWayland,
  siXfce,
  siZsh,
  type SimpleIcon,
} from 'simple-icons';

export type TipoFallback = 'terminal' | 'kernel' | 'ventana';

const ICONOS: Record<string, SimpleIcon> = {
  linux: siLinux,
  tux: siLinux,
  archlinux: siArchlinux,
  arch: siArchlinux,
  debian: siDebian,
  fedora: siFedora,
  ubuntu: siUbuntu,
  linuxmint: siLinuxmint,
  mint: siLinuxmint,
  opensuse: siOpensuse,
  xfce: siXfce,
  cinnamon: siCinnamon,
  nushell: siNushell,
  kde: siKde,
  'kde-plasma': siKde,
  gnome: siGnome,
  wayland: siWayland,
  bash: siGnubash,
  gnubash: siGnubash,
  zsh: siZsh,
  fish: siFishshell,
  fishshell: siFishshell,
  kitty: siKitty,
  alacritty: siAlacritty,
  hyprland: siHyprland,
  cachyos: siCachyos,
  proton: siProton,
  nixos: siNixos,
  i3: siI3,
  sway: siSway,
  vim: siVim,
  neovim: siNeovim,
  tmux: siTmux,
};

/** Alias de compatibilidad con nombres que no existen en simple-icons. */
export function resolverIcono(key?: string | null): SimpleIcon | null {
  if (!key) return null;
  return ICONOS[key] ?? null;
}

export function fallbackPara(key?: string | null): TipoFallback {
  const k = (key ?? '').toLowerCase();
  if (k.includes('terminal') || k.includes('shell') || k.includes('dotfiles')) return 'terminal';
  if (k.includes('wm') || k.includes('ventana') || k.includes('workspace')) return 'ventana';
  return 'kernel';
}

/** Etiqueta legible para el fallback cuando no hay marca oficial. */
export function etiquetaFallback(key?: string | null): string {
  return key ? key.replace(/-/g, ' ') : 'kernel';
}
