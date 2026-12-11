import type { RouteObject } from 'react-router-dom';
import LoginPage from '@/pages/auth/LoginPage';
import ActivateAccountPage from '@/pages/auth/ActivateAccountPage';
import ForbiddenPage from '@/pages/public/ForbiddenPage';
import NotFoundPage from '@/pages/public/NotFoundPage';

export const publicRoutes: RouteObject[] = [
  {
    path: '/',
    element: <LoginPage />,
  },
  {
    path: '/activar-cuenta',
    element: <ActivateAccountPage />,
  },
  {
    path: '/forbidden',
    element: <ForbiddenPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];

