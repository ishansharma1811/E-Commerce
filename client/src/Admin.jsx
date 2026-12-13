import { useEffect, useState } from 'react';
import { api } from './api.js';

const empty = { name: '', category: '', price: '', stock: '' };

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const refresh = () => api('/products').then(setProducts);
  const run = task => task.then(() => { setError(''); setForm(empty); return refresh(); }).catch(e => setError(e.message));
  useEffect(() => { run(Promise.resolve()); }, []);

  function save(e) {
    e.preventDefault();
    const { _id, name, category, price, stock } = form;
    const body = { name, category, price: Number(price), stock: Number(stock) };
    run(api(_id ? `/products/${_id}` : '/products', _id ? 'PUT' : 'POST', body));
  }

  return (
    <>
      <form onSubmit={save}>
        <h2>{form._id ? 'Edit product' : 'Add product'}</h2>
        {Object.keys(empty).map(key => (
          <input key={key} placeholder={key} required value={form[key]}
            type={key === 'price' || key === 'stock' ? 'number' : 'text'}
            onChange={e => setForm({ ...form, [key]: e.target.value })} />
        ))}
        <button>Save product</button>
      </form>
      <p role="alert">{error}</p>
      {products.map(p => (
        <div className="row" key={p._id}>
          <span>{p.name}, ₹{p.price}, stock {p.stock}</span>
          <button onClick={() => setForm(p)}>Edit</button>
          <button onClick={() => run(api(`/products/${p._id}`, 'DELETE'))}>Delete</button>
        </div>
      ))}
    </>
  );
}
