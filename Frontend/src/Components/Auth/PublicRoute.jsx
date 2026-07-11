import React from 'react';
import { Navigate, Outlet } from 'react-router';

export default function PublicRoute({ isAuthenticated }) {
  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }
  return <Outlet />;
}
