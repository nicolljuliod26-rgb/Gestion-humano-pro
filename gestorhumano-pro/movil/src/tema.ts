/** Sistema de diseño Neon Dark: los mismos tokens que la app web (frontend/src/styles/tokens.css). */
export const color = {
  negroEspacial: '#050711',
  negroProfundo: '#080B18',
  azulNoche: '#10152B',
  superficie: 'rgba(16, 21, 43, 0.78)',
  superficieSolida: '#0E1328',
  superficieInput: 'rgba(8, 11, 24, 0.85)',
  azulElectrico: '#0066FF',
  cian: '#00CFFF',
  violeta: '#7200FF',
  purpura: '#A855F7',
  verde: '#00E5A0',
  ambar: '#FFB547',
  rojo: '#FF4D6D',
  rojoSuave: '#FF8FA3',
  texto: '#E8EBF7',
  texto2: '#B4BBD3',
  textoSuave: '#8890AE',
  textoTenue: '#5E6685',
  borde: 'rgba(122, 140, 255, 0.16)',
  bordeFuerte: 'rgba(122, 140, 255, 0.3)',
  bordeBrillo: 'rgba(0, 207, 255, 0.55)',
  // Series de gráficas validadas para daltonismo y contraste
  serie: ['#00A6D6', '#A855F7', '#0FB07F', '#4D7DFF'],
} as const;

export const gradiente = {
  primario: ['#0066FF', '#5B2BFF', '#7200FF'] as const,
  neon: ['#00CFFF', '#0066FF', '#A855F7'] as const,
  fondo: ['#080B18', '#050711'] as const,
  peligro: ['#FF4D6D', '#C2185B'] as const,
};

export const radio = { sm: 8, md: 12, lg: 18, xl: 24 } as const;
export const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const tipo = {
  titulo: { fontSize: 28, fontWeight: '800' as const, color: '#fff', letterSpacing: -0.6 },
  subtitulo: { fontSize: 20, fontWeight: '700' as const, color: '#fff', letterSpacing: -0.3 },
  cuerpo: { fontSize: 15, color: color.texto2, lineHeight: 22 },
  pequeno: { fontSize: 13, color: color.textoSuave },
  etiqueta: { fontSize: 13, fontWeight: '600' as const, color: color.texto2 },
  sobretitulo: { fontSize: 11, fontWeight: '700' as const, color: color.textoTenue, letterSpacing: 1.4, textTransform: 'uppercase' as const },
};

export const brillo = (c: string, intensidad = 0.6) => ({
  shadowColor: c,
  shadowOpacity: intensidad,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 8,
});
