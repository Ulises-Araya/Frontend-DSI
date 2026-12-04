"use server";
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import type {
  Shift,
  ShiftStatus,
  User,
  ActionResponse as BaseActionResponse,
  Room,
  UserRole,
  BackendShift,
  BackendInvitation,
} from './types';
import { getMockDb, getFullBackendShifts } from './mock-db';

interface ActionResponse extends BaseActionResponse {
  user?: User;
  room?: Room;
  rooms?: Room[];
  shift?: Shift;
  resetData?: {
    dni: string;
    token: string;
  };
}

// --- SESSION HELPERS ---

async function getSessionData(): Promise<User | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session-data');
  if (!sessionCookie) return null;
  try {
    const parsed = JSON.parse(sessionCookie.value) as User;
    const db = getMockDb();
    const fresh = db.usuarios.find((u) => u.id.toString() === parsed.id);
    if (fresh) {
      return {
        id: fresh.id.toString(),
        dni: fresh.dni,
        fullName: fresh.nombre,
        email: fresh.email,
        role: (fresh.rol === 'usuario' ? 'user' : fresh.rol) as UserRole,
        profilePictureUrl: fresh.foto_url,
      };
    }
    return parsed;
  } catch {
    cookieStore.delete('session-data');
    return null;
  }
}

async function setSessionCookie(user: User) {
  const cookieStore = await cookies();
  // Keep cookie small if profilePictureUrl is a large base64 data URL
  const cookieUser: User = {
    ...user,
    profilePictureUrl:
      user.profilePictureUrl && user.profilePictureUrl.startsWith('data:')
        ? null
        : user.profilePictureUrl,
  };
  cookieStore.set('session-data', JSON.stringify(cookieUser), {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 8,
    path: '/',
  });
}

// --- AUTH ACTIONS ---

export async function loginUser(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const validatedFields = z
    .object({
      dni: z.string().min(1, 'DNI es requerido'),
      password: z.string().min(1, 'Contraseña es requerida'),
    })
    .safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  const { dni, password } = validatedFields.data;
  const db = getMockDb();

  const userRecord = db.usuarios.find((u) => u.dni.toLowerCase() === dni.trim().toLowerCase());
  if (!userRecord) {
    return { type: 'error', message: 'DNI o contraseña inválidos.' };
  }

  // In demo mode accept the stored password, "123456", or the user's own DNI
  const validPassword =
    password === userRecord.password || password === '123456' || password === userRecord.dni;
  if (!validPassword) {
    return { type: 'error', message: 'DNI o contraseña inválidos.' };
  }

  const frontendRole = userRecord.rol === 'usuario' ? 'user' : userRecord.rol;
  const sessionData: User = {
    id: userRecord.id.toString(),
    dni: userRecord.dni,
    fullName: userRecord.nombre,
    email: userRecord.email,
    role: frontendRole as UserRole,
    profilePictureUrl: userRecord.foto_url,
  };

  try {
    await setSessionCookie(sessionData);
  } catch (e) {
    console.error('Error setting cookie', e);
    return { type: 'error', message: 'No se pudo establecer la sesión del usuario.' };
  }

  if (sessionData.role === 'admin') {
    redirect('/dashboard/admin');
  } else {
    redirect('/dashboard/user');
  }
}

export async function registerUser(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const validatedFields = z
    .object({
      fullName: z.string().min(3, 'Nombre completo debe tener al menos 3 caracteres'),
      email: z.string().email('Email inválido'),
      dni: z
        .string()
        .min(7, 'DNI debe tener al menos 7 caracteres')
        .max(8, 'DNI debe tener como máximo 8 caracteres'),
      password: z.string().min(6, 'Contraseña debe tener al menos 6 caracteres'),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Las contraseñas no coinciden',
      path: ['confirmPassword'],
    })
    .safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  const { fullName, email, dni, password } = validatedFields.data;
  const db = getMockDb();

  if (db.usuarios.some((u) => u.dni === dni)) {
    return { type: 'error', message: 'Ya existe un usuario registrado con ese DNI.' };
  }
  if (db.usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { type: 'error', message: 'Ya existe un usuario registrado con ese email.' };
  }

  const id = db.nextIds.usuarios++;
  db.usuarios.push({
    id,
    dni,
    nombre: fullName,
    email,
    password,
    rol: 'usuario',
    foto_url: null,
  });

  return { type: 'success', message: 'Registro exitoso. Por favor, inicia sesión.' };
}

export async function getCurrentUser(): Promise<User | null> {
  return await getSessionData();
}

export async function logoutUser() {
  const cookieStore = await cookies();
  cookieStore.delete('session-data');
  redirect('/login');
}

export async function updateUserProfile(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const session = await getSessionData();
  if (!session?.id) return { type: 'error', message: 'Usuario no autenticado.' };

  const validatedFields = z
    .object({
      fullName: z.string().min(3, 'Nombre completo debe tener al menos 3 caracteres.'),
      email: z.string().email('Email inválido.'),
    })
    .safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const db = getMockDb();
  const userRecord = db.usuarios.find((u) => u.id.toString() === session.id);
  if (userRecord) {
    userRecord.nombre = validatedFields.data.fullName;
    userRecord.email = validatedFields.data.email;
  }

  const updatedUser: User = {
    ...session,
    fullName: validatedFields.data.fullName,
    email: validatedFields.data.email,
  };

  await setSessionCookie(updatedUser);
  return { type: 'success', message: 'Perfil actualizado exitosamente.', user: updatedUser };
}

export async function updateProfilePicture(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const session = await getSessionData();
  if (!session?.id) return { type: 'error', message: 'Usuario no autenticado.' };

  const file = formData.get('profilePicture') as File;
  if (!file || file.size === 0) {
    return { type: 'error', message: 'No se ha seleccionado ningún archivo.' };
  }
  if (file.size > 2 * 1024 * 1024) {
    return {
      type: 'error',
      message: 'El archivo es demasiado grande. El máximo es 2MB.',
      errors: { profilePicture: ['El archivo no debe superar los 2MB.'] },
    };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = file.type || 'image/jpeg';
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const db = getMockDb();
    const userRecord = db.usuarios.find((u) => u.id.toString() === session.id);
    if (userRecord) {
      userRecord.foto_url = dataUrl;
    }

    const updatedUser: User = {
      ...session,
      profilePictureUrl: dataUrl,
    };
    await setSessionCookie(updatedUser);

    return { type: 'success', message: 'Foto de perfil actualizada.', user: updatedUser };
  } catch (error) {
    console.error('Error en updateProfilePicture:', error);
    return { type: 'error', message: 'Ocurrió un error inesperado.' };
  }
}

export async function changeUserPassword(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const session = await getSessionData();
  if (!session?.id) return { type: 'error', message: 'Usuario no autenticado.' };

  const validatedFields = z
    .object({
      currentPassword: z.string().min(1, 'Contraseña actual es requerida.'),
      newPassword: z.string().min(6, 'Nueva contraseña debe tener al menos 6 caracteres.'),
      confirmNewPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: 'Las nuevas contraseñas no coinciden.',
      path: ['confirmNewPassword'],
    })
    .safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const db = getMockDb();
  const userRecord = db.usuarios.find((u) => u.id.toString() === session.id);
  if (userRecord) {
    userRecord.password = validatedFields.data.newPassword;
  }

  return { type: 'success', message: 'Contraseña actualizada exitosamente.' };
}

export async function requestPasswordReset(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const validatedFields = z
    .object({ dni: z.string().min(1, 'DNI es requerido') })
    .safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  const { dni } = validatedFields.data;
  const db = getMockDb();
  const userRecord = db.usuarios.find((u) => u.dni === dni);
  if (!userRecord) {
    return { type: 'error', message: 'No se encontró un usuario con ese DNI.' };
  }

  const token = Math.random().toString(36).slice(2, 10).toUpperCase();
  db.resetTokens[dni] = token;

  return {
    type: 'success',
    message: 'Si el DNI es válido, se ha generado un token de reseteo.',
    resetData: { dni, token },
  };
}

export async function resetPasswordWithToken(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const validatedFields = z
    .object({
      dni: z.string().min(1, 'DNI es requerido'),
      token: z.string().min(1, 'Token es requerido'),
      newPassword: z.string().min(6, 'La nueva contraseña es requerida.'),
      confirmNewPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: 'Las contraseñas no coinciden.',
      path: ['confirmNewPassword'],
    })
    .safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { dni, token, newPassword } = validatedFields.data;
  const db = getMockDb();
  if (db.resetTokens[dni] && db.resetTokens[dni] !== token) {
    return { type: 'error', message: 'Token de reseteo inválido.' };
  }
  const userRecord = db.usuarios.find((u) => u.dni === dni);
  if (!userRecord) {
    return { type: 'error', message: 'Usuario no encontrado.' };
  }
  userRecord.password = newPassword;
  delete db.resetTokens[dni];

  redirect('/login');
}

// --- SALA/ROOM ACTIONS ---

export async function getManagedRooms(): Promise<Room[]> {
  const db = getMockDb();
  return db.salas.map((room) => ({
    id: room.id.toString(),
    name: room.nombre,
    capacity: room.capacidad,
  }));
}

export async function addManagedRoom(
  prevState: ActionResponse | null,
  formDataOrObject: FormData | { nombre: string; capacidad: number }
): Promise<ActionResponse> {
  let dataObj: any;
  if (formDataOrObject instanceof FormData) {
    dataObj = Object.fromEntries(formDataOrObject.entries());
    dataObj.capacidad = Number(dataObj.capacidad);
  } else {
    dataObj = formDataOrObject;
  }
  const validatedFields = z
    .object({ nombre: z.string().min(3), capacidad: z.coerce.number().min(1) })
    .safeParse(dataObj);
  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const db = getMockDb();
  const id = db.nextIds.salas++;
  db.salas.push({
    id,
    nombre: validatedFields.data.nombre,
    capacidad: validatedFields.data.capacidad,
  });

  return { type: 'success', message: 'Sala agregada exitosamente.' };
}

export async function deleteManagedRoom(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const id = formData.get('id') as string;
  if (!id) return { type: 'error', message: 'ID de sala es requerido.' };

  const db = getMockDb();
  const idx = db.salas.findIndex((s) => s.id.toString() === id);
  if (idx === -1) {
    return { type: 'error', message: 'Sala no encontrada.' };
  }
  db.salas.splice(idx, 1);

  return { type: 'success', message: 'Sala eliminada exitosamente.' };
}

// --- SHIFT/TURNO ACTIONS ---

export async function createShift(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const session = await getSessionData();
  if (!session?.id) return { type: 'error', message: 'Usuario no autenticado.' };

  const validatedFields = z
    .object({
      date: z.string().min(1),
      startTime: z.string().min(1),
      endTime: z.string().min(1),
      theme: z.string().min(3),
      notes: z.string().optional(),
      area: z.string().min(1, 'Debe seleccionar una sala.'),
      invitedUserDnis: z.string().optional(),
    })
    .safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const data = validatedFields.data;
  const invitedDnis = data.invitedUserDnis
    ?.split(',')
    .map((d) => d.trim())
    .filter((d) => d) || [];

  const db = getMockDb();
  const newShiftId = db.nextIds.turnos++;

  db.turnos.unshift({
    id: newShiftId,
    fecha: data.date,
    hora_inicio: data.startTime.length === 5 ? `${data.startTime}:00` : data.startTime,
    hora_fin: data.endTime.length === 5 ? `${data.endTime}:00` : data.endTime,
    tematica: data.theme,
    cantidad_integrantes: 1 + invitedDnis.length,
    estado: 'pendiente',
    observaciones: data.notes || null,
    fecha_creacion: new Date().toISOString().slice(0, 10),
    id_usuario: parseInt(session.id, 10),
    id_sala: parseInt(data.area, 10),
  });

  for (const dni of invitedDnis) {
    const invitedUser = db.usuarios.find((u) => u.dni === dni);
    if (invitedUser) {
      db.invitados_turno.push({
        id: db.nextIds.invitados_turno++,
        id_turno: newShiftId,
        id_usuario: invitedUser.id,
        estado_invitacion: 'pendiente',
        asistencia: 'pendiente',
        fecha_respuesta: null,
      });
    }
  }

  return { type: 'success', message: 'Turno e invitaciones creadas exitosamente.' };
}

export async function getUserShifts(): Promise<Shift[]> {
  const session = await getSessionData();
  if (!session?.id) return [];

  const allShifts = getFullBackendShifts();
  const userRelatedShifts = allShifts.filter(
    (shift) =>
      shift.Usuario?.id.toString() === session.id ||
      shift.InvitadosTurnos.some((inv) => inv.Usuario?.dni === session.dni)
  );

  const uniqueShifts = userRelatedShifts.reduce((acc, current) => {
    if (!acc.find((item) => item.id === current.id)) {
      acc.push(current);
    }
    return acc;
  }, [] as BackendShift[]);

  return uniqueShifts.map(mapBackendShiftToFrontend);
}

export async function getAllShiftsAdmin(): Promise<Shift[]> {
  return getFullBackendShifts().map(mapBackendShiftToFrontend);
}

export async function updateShiftDetails(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const validatedFields = z
    .object({
      shiftId: z.string().min(1),
      date: z.string().min(1),
      startTime: z.string().min(1),
      endTime: z.string().min(1),
      theme: z.string().min(3),
      notes: z.string().optional(),
      area: z.string().min(1),
    })
    .safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      type: 'error',
      message: 'Error de validación.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  const { shiftId, date, startTime, endTime, theme, notes, area } = validatedFields.data;
  const db = getMockDb();
  const shift = db.turnos.find((t) => t.id.toString() === shiftId);
  if (!shift) {
    return { type: 'error', message: 'Turno no encontrado.' };
  }

  shift.fecha = date;
  shift.hora_inicio = startTime.length === 5 ? `${startTime}:00` : startTime;
  shift.hora_fin = endTime.length === 5 ? `${endTime}:00` : endTime;
  shift.tematica = theme;
  shift.observaciones = notes || null;
  shift.id_sala = parseInt(area, 10);

  return { type: 'success', message: 'Turno actualizado' };
}

export async function cancelShift(prevState: ActionResponse | null, formData: FormData): Promise<ActionResponse> {
  const shiftId = formData.get('shiftId') as string;
  if (!shiftId) return { type: 'error', message: 'ID de turno requerido.' };

  const db = getMockDb();
  const shift = db.turnos.find((t) => t.id.toString() === shiftId);
  if (!shift) {
    return { type: 'error', message: 'No se pudo cancelar el turno' };
  }
  shift.estado = 'cancelado';

  return { type: 'success', message: 'Turno cancelado' };
}

export async function updateShiftStatus(shiftId: string, status: ShiftStatus): Promise<ActionResponse> {
  const db = getMockDb();
  const shift = db.turnos.find((t) => t.id.toString() === shiftId);
  if (!shift) {
    return { type: 'error', message: 'No se pudo actualizar el estado' };
  }
  shift.estado = status;
  return { type: 'success', message: 'Estado actualizado' };
}

export async function respondToShiftInvitation(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  const invitationId = formData.get('invitationId') as string;
  const response = formData.get('response') as 'aceptar' | 'rechazar';

  if (!invitationId || !response) {
    return { type: 'error', message: 'Faltan datos para responder a la invitación.' };
  }
  const estado_invitacion = response === 'aceptar' ? 'aceptado' : 'rechazado';

  const db = getMockDb();
  const inv = db.invitados_turno.find((i) => i.id.toString() === invitationId);
  if (!inv) {
    return { type: 'error', message: 'No se pudo responder a la invitación.' };
  }
  inv.estado_invitacion = estado_invitacion;
  inv.fecha_respuesta = new Date().toISOString().slice(0, 10);

  return { type: 'success', message: 'Respuesta enviada exitosamente.' };
}

// --- USER ACTIONS ---

export async function findUserByDni(dni: string): Promise<User | null> {
  const db = getMockDb();
  const u = db.usuarios.find((user) => user.dni === dni);
  if (!u) return null;
  const frontendRole = u.rol === 'usuario' ? 'user' : u.rol;
  return {
    id: u.id.toString(),
    dni: u.dni,
    fullName: u.nombre,
    email: u.email,
    role: frontendRole as UserRole,
    profilePictureUrl: u.foto_url,
  };
}

// --- HELPER FUNCTIONS ---
function mapBackendShiftToFrontend(backendShift: BackendShift): Shift {
  const creator = backendShift.Usuario;
  const invitations = backendShift.InvitadosTurnos || [];

  const acceptedCount = invitations.filter(
    (inv: BackendInvitation) => inv.estado_invitacion === 'aceptado'
  ).length;
  const participantCount = 1 + acceptedCount;

  return {
    id: backendShift.id.toString(),
    date: backendShift.fecha,
    startTime: backendShift.hora_inicio.substring(0, 5),
    endTime: backendShift.hora_fin.substring(0, 5),
    theme: backendShift.tematica,
    participantCount,
    notes: backendShift.observaciones,
    area: backendShift.Sala?.nombre || 'Sala no especificada',
    status: backendShift.estado,
    creatorId: creator?.id.toString() || '',
    creatorDni: creator?.dni || '',
    creatorFullName: creator?.nombre || 'Creador Desconocido',
    invitedUserDnis: invitations
      .map((inv: BackendInvitation) => inv.Usuario?.dni)
      .filter((dni): dni is string => typeof dni === 'string'),
    invitations: invitations.map((inv: BackendInvitation) => ({
      id: inv.id.toString(),
      userId: inv.id_usuario.toString(),
      userDni: inv.Usuario?.dni ?? '',
      status: inv.estado_invitacion,
    })),
  };
}
