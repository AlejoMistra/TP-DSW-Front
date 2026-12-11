import type { LucideIcon } from 'lucide-react';
import {
  Calendar,
  ClipboardList,
  CreditCard,
  CircleUser,
  Dumbbell,
  House,
  NotebookPen,
  UserCheck,
  Users,
} from 'lucide-react';
import type { UserRole } from '@/features/auth/models/auth';

export type SidebarLink = {
  to: string;
  label: string;
  icon?: LucideIcon;
};

export const ROLE_NAVIGATION: Record<
  UserRole,
  { title: string; links: SidebarLink[] }
> = {
  ADMIN: {
    title: 'Administrativo',
    links: [
      { to: '/administrativo/menu', label: 'Inicio', icon: House },
      { to: '/administrativo/socios', label: 'Socios', icon: Users },
      {
        to: '/administrativo/instructores',
        label: 'Instructores',
        icon: UserCheck,
      },
      { to: '/administrativo/clases', label: 'Clases', icon: Calendar },
      { to: '/administrativo/planes', label: 'Planes', icon: CreditCard },
    ],
  },
  INSTRUCTOR: {
    title: 'Instructor',
    links: [
      { to: '/instructor/inicio', label: 'Inicio', icon: House },
      { to: '/instructor/rutinas', label: 'Rutinas', icon: ClipboardList },
      { to: '/instructor/ejercicios', label: 'Ejercicios', icon: NotebookPen },
    ],
  },
  MEMBER: {
    title: 'Socio',
    links: [
      { to: '/socio/inicio', label: 'Inicio', icon: House },
      { to: '/socio/rutinas', label: 'Rutinas', icon: Dumbbell },
      { to: '/socio/clases', label: 'Clases', icon: Calendar },
      { to: '/socio/perfil', label: 'Perfil', icon: CircleUser },
    ],
  },
};

export const ADMIN_LINKS = ROLE_NAVIGATION.ADMIN.links;
export const INSTRUCTOR_LINKS = ROLE_NAVIGATION.INSTRUCTOR.links;
export const MEMBER_LINKS = ROLE_NAVIGATION.MEMBER.links;
