import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

/**
 * Carga datos de la API al enfocar la pantalla (así los cambios hechos en otra
 * pantalla se reflejan al volver), con soporte para "tirar para actualizar".
 */
export function useDatos<T>(cargar: () => Promise<T>) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [refrescando, setRefrescando] = useState(false);
  const fn = useRef(cargar);
  fn.current = cargar;

  const recargar = useCallback(async (manual = false) => {
    if (manual) setRefrescando(true);
    try {
      setDatos(await fn.current());
      setError('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRefrescando(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { recargar(); }, [recargar]));
  return { datos, error, refrescando, recargar, setDatos };
}

export const fechaLarga = (aaaaMmDd: string) => {
  const [a, m, d] = aaaaMmDd.split('-').map(Number);
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `${d} de ${meses[m - 1]} de ${a}`;
};

export function haceCuanto(fecha: string) {
  const seg = Math.round((Date.now() - new Date(fecha).getTime()) / 1000);
  if (seg < 60) return 'hace un momento';
  if (seg < 3600) return `hace ${Math.round(seg / 60)} min`;
  if (seg < 86400) return `hace ${Math.round(seg / 3600)} h`;
  return `hace ${Math.round(seg / 86400)} d`;
}
