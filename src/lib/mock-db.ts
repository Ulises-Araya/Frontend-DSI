import type { BackendInvitation, BackendRoom, BackendShift, BackendUser, InvitationStatus, ShiftStatus } from './types';

export interface MockUserRecord extends BackendUser {
  password: string;
}

export interface MockShiftRecord {
  id: number;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  tematica: string;
  cantidad_integrantes: number;
  estado: ShiftStatus;
  observaciones: string | null;
  fecha_creacion: string;
  id_usuario: number;
  id_sala: number;
}

export interface MockInvitationRecord {
  id: number;
  id_turno: number;
  id_usuario: number;
  estado_invitacion: InvitationStatus;
  asistencia: string | null;
  fecha_respuesta: string | null;
}

export interface MockDbState {
  usuarios: MockUserRecord[];
  salas: BackendRoom[];
  turnos: MockShiftRecord[];
  invitados_turno: MockInvitationRecord[];
  resetTokens: Record<string, string>;
  nextIds: {
    usuarios: number;
    salas: number;
    turnos: number;
    invitados_turno: number;
  };
}

function createInitialState(): MockDbState {
  return {
    usuarios: [
      { id: 4, dni: 'admin1', nombre: 'admin1', email: 'admin1@admin.com', password: '123456', rol: 'admin', foto_url: '/avatars/user-4.jpg' },
      { id: 11, dni: '24567891', nombre: 'María Fernanda Gómez', email: 'mfgomez@frd.utn.edu.ar', password: '123456', rol: 'admin', foto_url: null },
      { id: 13, dni: '35234567', nombre: 'Camila Belén Torres', email: 'cbtorres@frd.utn.edu.ar', password: '123456', rol: 'usuario', foto_url: null },
      { id: 14, dni: '38456789', nombre: 'Lucas Martín Fernández', email: 'lmfernandez@frd.utn.edu.ar', password: '123456', rol: 'usuario', foto_url: null },
      { id: 15, dni: '39876543', nombre: 'Sofía Agustina López', email: 'slopez@frd.utn.edu.ar', password: '123456', rol: 'usuario', foto_url: null },
      { id: 16, dni: '32678901', nombre: 'Diego Alejandro Sosa', email: 'dasosa@frd.utn.edu.ar', password: '123456', rol: 'admin', foto_url: null },
      { id: 17, dni: '41234567', nombre: 'Valentina Ruiz', email: 'vruiz@frd.utn.edu.ar', password: '123456', rol: 'usuario', foto_url: null },
      { id: 18, dni: '42345678', nombre: 'Mateo Nicolás Pérez', email: 'mnperez@frd.utn.edu.ar', password: '123456', rol: 'usuario', foto_url: null },
      { id: 19, dni: '43456789', nombre: 'Florencia Dahiana Aquino', email: 'fdaquino@frd.utn.edu.ar', password: '123456', rol: 'usuario', foto_url: null },
      { id: 20, dni: '44567890', nombre: 'Santiago Ezequiel Benítez', email: 'sebenitez@frd.utn.edu.ar', password: '123456', rol: 'usuario', foto_url: null },
      { id: 21, dni: '30123456', nombre: 'Juan Pablo Rodríguez', email: 'jprodriguez@frd.utn.edu.ar', password: '123456', rol: 'usuario', foto_url: '/avatars/user-21.jpg' },
    ],
    salas: [
      { id: 1, nombre: 'BIBLIOTECA - Uso Notebooks', capacidad: 10 },
      { id: 2, nombre: 'BIBLIOTECA - Uso Salas', capacidad: 20 },
      { id: 3, nombre: 'Espacio Progresar', capacidad: 15 },
      { id: 4, nombre: 'Laboratorio Electrónica General - Sistema de Control (R2)', capacidad: 12 },
      { id: 5, nombre: 'Laboratorio Electromecánica', capacidad: 12 },
      { id: 6, nombre: 'Laboratorio Física', capacidad: 10 },
      { id: 7, nombre: 'Laboratorio Fagdut', capacidad: 8 },
      { id: 8, nombre: 'Laboratorio Isilab', capacidad: 10 },
      { id: 9, nombre: 'Laboratorio Química (Uso de Campana)', capacidad: 6 },
      { id: 10, nombre: 'Laboratorio Sistemas Embebidos - Comunicaciones (R1)', capacidad: 12 },
    ],
    turnos: [
      { id: 1, fecha: '2026-10-08', hora_inicio: '08:00:00', hora_fin: '10:00:00', tematica: 'Práctica de Física - Cinemática y dinámica', cantidad_integrantes: 4, estado: 'pendiente', observaciones: null, fecha_creacion: '2026-10-05', id_usuario: 21, id_sala: 6 },
      { id: 2, fecha: '2026-10-09', hora_inicio: '14:00:00', hora_fin: '17:00:00', tematica: 'Proyecto final - Sistema de control de temperatura con Arduino', cantidad_integrantes: 3, estado: 'aceptado', observaciones: 'Traer placas Arduino, sensores DHT22 y notebooks', fecha_creacion: '2026-10-03', id_usuario: 14, id_sala: 4 },
      { id: 3, fecha: '2026-09-30', hora_inicio: '10:00:00', hora_fin: '12:00:00', tematica: 'Clase práctica Programación II - Uso de notebooks', cantidad_integrantes: 5, estado: 'aceptado', observaciones: null, fecha_creacion: '2026-09-25', id_usuario: 13, id_sala: 1 },
      { id: 4, fecha: '2026-10-07', hora_inicio: '18:00:00', hora_fin: '20:00:00', tematica: 'Grupo de estudio - Química general', cantidad_integrantes: 3, estado: 'pendiente', observaciones: 'Turno recién creado, pendiente de invitar integrantes', fecha_creacion: '2026-10-06', id_usuario: 15, id_sala: 9 },
      { id: 5, fecha: '2026-09-28', hora_inicio: '15:00:00', hora_fin: '18:00:00', tematica: 'Ensayo de circuitos - Laboratorio Electromecánica', cantidad_integrantes: 3, estado: 'aceptado', observaciones: null, fecha_creacion: '2026-09-22', id_usuario: 16, id_sala: 5 },
      { id: 6, fecha: '2026-10-10', hora_inicio: '09:00:00', hora_fin: '11:00:00', tematica: 'Análisis de muestras - Isilab', cantidad_integrantes: 4, estado: 'pendiente', observaciones: 'Sujeto a confirmación de reactivos', fecha_creacion: '2026-10-04', id_usuario: 17, id_sala: 8 },
      { id: 7, fecha: '2026-09-29', hora_inicio: '13:00:00', hora_fin: '15:00:00', tematica: 'Práctica Sistemas Embebidos - Comunicaciones', cantidad_integrantes: 2, estado: 'cancelado', observaciones: 'Cancelado por mantenimiento del laboratorio R1', fecha_creacion: '2026-09-20', id_usuario: 18, id_sala: 10 },
      { id: 8, fecha: '2026-10-13', hora_inicio: '16:00:00', hora_fin: '18:00:00', tematica: 'Tutoría de Matemática - Espacio Progresar', cantidad_integrantes: 6, estado: 'aceptado', observaciones: 'Tutoría abierta, traer apuntes de AM1', fecha_creacion: '2026-10-02', id_usuario: 4, id_sala: 3 },
      { id: 9, fecha: '2026-10-06', hora_inicio: '10:00:00', hora_fin: '12:00:00', tematica: 'Trabajo grupal - Documentación de proyecto', cantidad_integrantes: 3, estado: 'pendiente', observaciones: null, fecha_creacion: '2026-10-05', id_usuario: 19, id_sala: 2 },
      { id: 10, fecha: '2026-09-25', hora_inicio: '09:00:00', hora_fin: '12:00:00', tematica: 'Práctica de Química - Destilación con campana', cantidad_integrantes: 2, estado: 'aceptado', observaciones: null, fecha_creacion: '2026-09-20', id_usuario: 20, id_sala: 9 },
      { id: 11, fecha: '2026-09-12', hora_inicio: '14:00:00', hora_fin: '16:00:00', tematica: 'Repaso de Álgebra - Uso de notebooks', cantidad_integrantes: 3, estado: 'aceptado', observaciones: null, fecha_creacion: '2026-09-08', id_usuario: 21, id_sala: 1 },
      { id: 12, fecha: '2026-09-18', hora_inicio: '09:00:00', hora_fin: '11:00:00', tematica: 'Práctica de Electrónica - Medición con osciloscopio', cantidad_integrantes: 2, estado: 'aceptado', observaciones: 'Traer multímetro propio', fecha_creacion: '2026-09-12', id_usuario: 21, id_sala: 4 },
      { id: 13, fecha: '2026-08-28', hora_inicio: '16:00:00', hora_fin: '18:00:00', tematica: 'Preparación de informe - Laboratorio Física', cantidad_integrantes: 3, estado: 'cancelado', observaciones: 'Cancelado por superposición con parcial', fecha_creacion: '2026-08-20', id_usuario: 21, id_sala: 6 },
      { id: 14, fecha: '2026-09-05', hora_inicio: '10:00:00', hora_fin: '12:00:00', tematica: 'Apoyo a ingresantes - Espacio Progresar', cantidad_integrantes: 4, estado: 'aceptado', observaciones: null, fecha_creacion: '2026-08-30', id_usuario: 21, id_sala: 3 },
    ],
    invitados_turno: [
      { id: 1, id_turno: 1, id_usuario: 13, estado_invitacion: 'pendiente', asistencia: 'pendiente', fecha_respuesta: null },
      { id: 2, id_turno: 1, id_usuario: 14, estado_invitacion: 'pendiente', asistencia: 'pendiente', fecha_respuesta: null },
      { id: 3, id_turno: 1, id_usuario: 15, estado_invitacion: 'pendiente', asistencia: 'pendiente', fecha_respuesta: null },
      { id: 5, id_turno: 2, id_usuario: 18, estado_invitacion: 'aceptado', asistencia: 'pendiente', fecha_respuesta: '2026-10-05' },
      { id: 7, id_turno: 3, id_usuario: 14, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-26' },
      { id: 8, id_turno: 3, id_usuario: 15, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-27' },
      { id: 9, id_turno: 3, id_usuario: 20, estado_invitacion: 'aceptado', asistencia: 'ausente', fecha_respuesta: '2026-09-27' },
      { id: 11, id_turno: 5, id_usuario: 14, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-24' },
      { id: 13, id_turno: 6, id_usuario: 13, estado_invitacion: 'rechazado', asistencia: null, fecha_respuesta: '2026-10-05' },
      { id: 14, id_turno: 6, id_usuario: 19, estado_invitacion: 'pendiente', asistencia: 'pendiente', fecha_respuesta: null },
      { id: 15, id_turno: 7, id_usuario: 19, estado_invitacion: 'aceptado', asistencia: null, fecha_respuesta: '2026-09-22' },
      { id: 17, id_turno: 8, id_usuario: 13, estado_invitacion: 'aceptado', asistencia: 'pendiente', fecha_respuesta: '2026-10-04' },
      { id: 18, id_turno: 8, id_usuario: 15, estado_invitacion: 'aceptado', asistencia: 'pendiente', fecha_respuesta: '2026-10-04' },
      { id: 19, id_turno: 8, id_usuario: 19, estado_invitacion: 'aceptado', asistencia: 'pendiente', fecha_respuesta: '2026-10-05' },
      { id: 20, id_turno: 8, id_usuario: 20, estado_invitacion: 'pendiente', asistencia: 'pendiente', fecha_respuesta: null },
      { id: 22, id_turno: 9, id_usuario: 17, estado_invitacion: 'pendiente', asistencia: 'pendiente', fecha_respuesta: null },
      { id: 23, id_turno: 10, id_usuario: 15, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-21' },
      { id: 24, id_turno: 2, id_usuario: 21, estado_invitacion: 'aceptado', asistencia: 'pendiente', fecha_respuesta: '2026-10-04' },
      { id: 25, id_turno: 3, id_usuario: 21, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-26' },
      { id: 26, id_turno: 5, id_usuario: 21, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-23' },
      { id: 27, id_turno: 6, id_usuario: 21, estado_invitacion: 'aceptado', asistencia: 'pendiente', fecha_respuesta: '2026-10-05' },
      { id: 28, id_turno: 8, id_usuario: 21, estado_invitacion: 'aceptado', asistencia: 'pendiente', fecha_respuesta: '2026-10-03' },
      { id: 29, id_turno: 9, id_usuario: 21, estado_invitacion: 'pendiente', asistencia: 'pendiente', fecha_respuesta: null },
      { id: 30, id_turno: 11, id_usuario: 13, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-09' },
      { id: 31, id_turno: 11, id_usuario: 15, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-10' },
      { id: 32, id_turno: 12, id_usuario: 18, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-13' },
      { id: 33, id_turno: 13, id_usuario: 19, estado_invitacion: 'aceptado', asistencia: null, fecha_respuesta: '2026-08-22' },
      { id: 34, id_turno: 14, id_usuario: 11, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-01' },
      { id: 35, id_turno: 14, id_usuario: 17, estado_invitacion: 'aceptado', asistencia: 'presente', fecha_respuesta: '2026-09-02' },
      { id: 36, id_turno: 14, id_usuario: 20, estado_invitacion: 'aceptado', asistencia: 'ausente', fecha_respuesta: '2026-09-02' },
      { id: 37, id_turno: 4, id_usuario: 21, estado_invitacion: 'aceptado', asistencia: 'pendiente', fecha_respuesta: '2026-10-06' },
    ],
    resetTokens: {},
    nextIds: {
      usuarios: 22,
      salas: 11,
      turnos: 15,
      invitados_turno: 38,
    },
  };
}

declare global {
  var __turneroMockDb: MockDbState | undefined;
}

export function getMockDb(): MockDbState {
  if (!globalThis.__turneroMockDb) {
    globalThis.__turneroMockDb = createInitialState();
  }
  return globalThis.__turneroMockDb;
}

export function getFullBackendShifts(): BackendShift[] {
  const db = getMockDb();
  return db.turnos.map((t) => {
    const creator = db.usuarios.find((u) => u.id === t.id_usuario) ?? {
      id: t.id_usuario,
      dni: '',
      nombre: 'Usuario desconocido',
      email: '',
      rol: 'usuario' as const,
      foto_url: null,
    };
    const room = db.salas.find((s) => s.id === t.id_sala) ?? {
      id: t.id_sala,
      nombre: 'Sala no especificada',
      capacidad: 0,
    };
    const invitations: BackendInvitation[] = db.invitados_turno
      .filter((inv) => inv.id_turno === t.id)
      .map((inv) => {
        const invitedUser = db.usuarios.find((u) => u.id === inv.id_usuario);
        return {
          id: inv.id,
          id_turno: inv.id_turno,
          id_usuario: inv.id_usuario,
          estado_invitacion: inv.estado_invitacion,
          Usuario: invitedUser
            ? {
                id: invitedUser.id,
                dni: invitedUser.dni,
                nombre: invitedUser.nombre,
                email: invitedUser.email,
                rol: invitedUser.rol,
                foto_url: invitedUser.foto_url,
              }
            : undefined,
        };
      });

    return {
      id: t.id,
      fecha: t.fecha,
      hora_inicio: t.hora_inicio,
      hora_fin: t.hora_fin,
      tematica: t.tematica,
      cantidad_integrantes: t.cantidad_integrantes,
      estado: t.estado,
      observaciones: t.observaciones ?? '',
      id_usuario: t.id_usuario,
      id_sala: t.id_sala,
      Usuario: {
        id: creator.id,
        dni: creator.dni,
        nombre: creator.nombre,
        email: creator.email,
        rol: creator.rol,
        foto_url: creator.foto_url,
      },
      Sala: room,
      InvitadosTurnos: invitations,
    };
  });
}
