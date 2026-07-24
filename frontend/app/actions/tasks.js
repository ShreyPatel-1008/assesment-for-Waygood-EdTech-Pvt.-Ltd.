'use server'

import { cookies } from 'next/headers';

import { API_URL } from '../../lib/api';

async function getToken() {
  try {
    const cookieStore = await cookies();
    return cookieStore?.get('token')?.value || null;
  } catch {
    return null;
  }
}

export async function getTasks() {
  const token = await getToken();
  if (!token) return [];

  const res = await fetch(`${API_URL}/api/tasks`, {
    headers: { 'x-auth-token': token },
    cache: 'no-store',
  });

  if (!res.ok) return [];
  return res.json();
}

export async function getTaskById(id) {
  const token = await getToken();
  if (!token) return null;

  const res = await fetch(`${API_URL}/api/tasks/${id}`, {
    headers: { 'x-auth-token': token },
    cache: 'no-store',
  });

  if (!res.ok) return null;
  return res.json();
}

export async function createTask(prevState, formData) {
  const token = await getToken();
  if (!token) return { error: 'Not authenticated' };

  const title = formData.get('title');
  const operation = formData.get('operation');
  const inputText = formData.get('inputText');

  const res = await fetch(`${API_URL}/api/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': token,
    },
    body: JSON.stringify({ title, operation, inputText }),
  });

  if (!res.ok) {
    let message = 'Failed to create task';
    try {
      const error = await res.json();
      message = error.message || message;
    } catch {
      message = (await res.text()) || message;
    }
    return { error: message };
  }

  const task = await res.json();
  // Return the task ID so the client can redirect
  return { taskId: task._id };
}
