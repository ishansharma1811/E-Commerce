import { useState } from 'react';
import { api } from './api.js';

export default function Login({ signIn }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      signIn(await api(isNew ? '/register' : '/login', 'POST', Object.fromEntries(new FormData(e.target))));
    } catch (err) { setError(err.message); }
  }

  return (
    <form onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      {isNew && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength="6" required />
      <p role="alert">{error}</p>
      <button>{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" onClick={() => setIsNew(!isNew)}>{isNew ? 'I have an account' : 'I am new here'}</button>
    </form>
  );
}
