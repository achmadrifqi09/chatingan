import { defineNuxtRouteMiddleware } from "nuxt/app";

export default defineNuxtRouteMiddleware(async (to) => {
  // Only apply to /admin routes, excluding /admin/login
  if (to.path.startsWith('/admin') && to.path !== '/admin/login') {
    const { data, error } = await useFetch('/api/auth/me');
    
    if (error.value || !data.value) {
      return navigateTo('/admin/login');
    }
  }
  
  // Redirect away from login if already logged in
  if (to.path === '/admin/login') {
    const { data } = await useFetch('/api/auth/me');
    if (data.value) {
      return navigateTo('/admin/dashboard');
    }
  }
});
