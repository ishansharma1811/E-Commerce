import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api.js';

export default function Cart({ cart, setCart, user }) {
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const change = (id, step) => setCart(cart
    .map(i => i._id === id ? { ...i, qty: Math.min(i.qty + step, i.stock) } : i)
    .filter(i => i.qty > 0));

  async function placeOrder() {
    if (!user) return navigate('/login');
    setBusy(true);
    try {
      await api('/orders', 'POST', { address, items: cart.map(i => ({ id: i._id, qty: i.qty })) });
      setCart([]);
      navigate('/orders');
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  if (!cart.length) return <p>Your cart is empty. Add something from the home page.</p>;
  return (
    <>
      <h2>Your cart</h2>
      {cart.map(i => (
        <div className="row" key={i._id}>
          <span>{i.name}, ₹{i.price}</span>
          <button onClick={() => change(i._id, -1)}>−</button>{i.qty}
          <button onClick={() => change(i._id, 1)}>+</button>
        </div>
      ))}
      <h3>Total: ₹{total}</h3>
      <textarea placeholder="Delivery address" value={address} onChange={e => setAddress(e.target.value)} />
      <p role="alert">{error}</p>
      <button disabled={busy} onClick={placeOrder}>{busy ? 'Placing order…' : 'Place order (cash on delivery)'}</button>
    </>
  );
}
