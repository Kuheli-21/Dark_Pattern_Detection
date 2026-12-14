import client, { setAccessToken } from './client';

export const loginApi = async (email, password) => {
  const response = await client.post('/auth/login', { email, password });
  if (response.data.accessToken) {
    setAccessToken(response.data.accessToken);
  }
  return response.data;
};

export const signupApi = async (email, password, name) => {
  const payload = { email, password };
  if (typeof name === 'string' && name.trim()) {
    payload.name = name.trim();
  }
  const response = await client.post('/auth/signup', payload);
  if (response.data.accessToken) {
    setAccessToken(response.data.accessToken);
  }
  return response.data;
};

export const refreshTokenApi = async () => {
  const response = await client.post('/auth/refresh');
  if (response.data.accessToken) {
    setAccessToken(response.data.accessToken);
  }
  return response.data;
};

export const logoutApi = async () => {
  try {
    await client.post('/auth/logout');
  } finally {
    setAccessToken(null);
  }
};

export const updateProfileApi = async (name) => {
  const response = await client.patch('/auth/profile', { name });
  return response.data;
};
