import { useEffect, useState } from 'react';
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import Products from './Products.jsx';
import Cart from './Cart.jsx';
import Login from './Login.jsx';
import Orders from './Orders.jsx';
import Admin from './Admin.jsx';

const load = (key, fallback) => JSON.parse(localStorage.getItem(key)) || fallback;

export default function App() {
  const [user, setUser] = useState(() => load('user', null));
  const [cart, setCart] = useState(() => load('cart', []));
  const navigate = useNavigate();

  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);

  const signIn = u => { localStorage.setItem('user', JSON.stringify(u)); setUser(u); navigate('/'); };
  const signOut = () => { localStorage.removeItem('user'); setUser(null); navigate('/'); };
  const add = p => setCart(c => c.some(i => i._id === p._id)
    ? c.map(i => i._id === p._id ? { ...i, qty: Math.min(i.qty + 1, p.stock) } : i)
    : [...c, { ...p, qty: 1 }]);

  return (
    <>
      <nav>
        <Link to="/"><b>ShopEasy</b></Link>
        <Link to="/cart">Cart ({cart.reduce((n, i) => n + i.qty, 0)})</Link>
        {user && <Link to="/orders">Orders</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user ? <button onClick={signOut}>Log out</button> : <Link to="/login">Log in</Link>}
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Products add={add} />} />
          <Route path="/cart" element={<Cart cart={cart} setCart={setCart} user={user} />} />
          <Route path="/login" element={<Login signIn={signIn} />} />
          <Route path="/orders" element={user ? <Orders user={user} /> : <Navigate to="/login" />} />
          <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
