import type { NavigatorScreenParams } from '@react-navigation/native';

export type RutasAuth = {
  Bienvenida: undefined;
  Login: { correo?: string; mensaje?: string } | undefined;
  Registro: undefined;
  Verificar: { correo?: string; nuevo?: boolean; envioFallido?: boolean; aviso?: string } | undefined;
  Recuperar: { correo?: string } | undefined;
};

export type RutasPestanas = {
  Inicio: undefined;
  Personas: undefined;
  Telefonos: undefined;
  Reportes: undefined;
  Mas: undefined;
};

export type RutasApp = {
  Pestanas: NavigatorScreenParams<RutasPestanas> | undefined;
  DetallePersona: { id: number };
  FormularioPersona: { id?: number } | undefined;
  RedesSociales: undefined;
  PerfilesSociales: { usuarioId?: number } | undefined;
  Perfil: undefined;
  Configuracion: undefined;
};
