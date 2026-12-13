const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, method = 'GET', body) {
  const user = JSON.parse(localStorage.getItem('user'));
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(user && { Authorization: `Bearer ${user.token}` }) },
    body: body && JSON.stringify(body)
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
