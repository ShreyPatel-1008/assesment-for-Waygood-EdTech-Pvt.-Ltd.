'use server'

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { API_URL } from '../../lib/api';

export async function login(prevState, formData) {
  const email = formData.get('email');
  const password = formData.get('password');

  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    let message = 'Login failed';
    try {
      const error = await res.json();
      message = error.message || message;
    } catch {
      message = await res.text() || message;
    }
    return { error: message };
  }

  const data = await res.json();
  const token = data.token;

  // Next.js 15+: cookies() is async
  const cookieStore = await cookies();
  cookieStore.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  });

  redirect('/dashboard');
}

export async function signup(prevState, formData) {
  const email = formData.get('email');
  const password = formData.get('password');

  const res = await fetch(`${API_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    let message = 'Signup failed';
    try {
      const error = await res.json();
      message = error.message || message;
    } catch {
      message = await res.text() || message;
    }
    return { error: message };
  }

  const data = await res.json();
  const token = data.token;

  // Next.js 15+: cookies() is async
  const cookieStore = await cookies();
  cookieStore.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  });

  redirect('/dashboard');
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete('token');
  redirect('/login');
}
