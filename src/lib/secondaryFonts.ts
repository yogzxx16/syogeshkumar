let loaded = false;

export function loadSecondaryFonts(): void {
  if (loaded) return;
  loaded = true;

  void Promise.all([
    import('@fontsource/instrument-serif/latin-400.css'),
    import('@fontsource/instrument-serif/latin-400-italic.css'),
    import('@fontsource/caveat/latin-600.css'),
    import('@/styles/secondary-fonts.css'),
  ]);
}
