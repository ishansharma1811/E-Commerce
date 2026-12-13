import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Orders({ user }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const refresh = () => api('/orders').then(setOrders).catch(e => setError(e.message));
  useEffect(() => { refresh(); }, []);

  const update = (id, status) => api(`/orders/${id}`, 'PATCH', { status }).then(refresh).catch(e => setError(e.message));

  return (
    <>
      <h2>Orders</h2>
      <p role="alert">{error}</p>
      {!orders.length && <p>No orders yet.</p>}
      {orders.map(o => (
        <article key={o._id}>
          <b>₹{o.total}</b>
          <p>{o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p>
          <p>{o.address}</p>
          {user.role === 'admin'
            ? <select value={o.status} onChange={e => update(o._id, e.target.value)}>
                {['Placed', 'Shipped', 'Delivered'].map(s => <option key={s}>{s}</option>)}
              </select>
            : <span>Status: {o.status}</span>}
        </article>
      ))}
    </>
  );
}
