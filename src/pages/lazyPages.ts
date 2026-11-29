import { lazy } from 'react'

export const loadLoginPage = () => import('./LoginPage').then((module) => ({ default: module.LoginPage }))
export const loadMapPage = () => import('./MapPage').then((module) => ({ default: module.MapPage }))
const loadDashboardPage = () => import('./DashboardPage').then((module) => ({ default: module.DashboardPage }))
const loadShuttlePage = () => import('./ShuttlePage').then((module) => ({ default: module.ShuttlePage }))
const loadUsersPage = () => import('./UsersPage').then((module) => ({ default: module.UsersPage }))

export const LoginPage = lazy(loadLoginPage)
export const MapPage = lazy(loadMapPage)
export const DashboardPage = lazy(loadDashboardPage)
export const ShuttlePage = lazy(loadShuttlePage)
export const UsersPage = lazy(loadUsersPage)
