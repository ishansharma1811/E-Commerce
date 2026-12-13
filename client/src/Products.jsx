
import { useEffect, useState } from 'react';
import { api } from './api.js';

const images = {
  'Wireless Mouse': 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&auto=format&fit=crop',
  'USB Keyboard': 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop',
  'Water Bottle': 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop',
  'Notebook Set': 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500&auto=format&fit=crop',
  'Earbuds': 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500&fit=crop',
  'Pen Holder': 'https://flyingtiger.com/cdn/shop/products/flying-tiger-copenhagen-office-default-title-pencil-holder-27687485243590_grande.jpg?v=1767707017',
};

export default function Products({ add }) {
  const [all, setAll] = useState([]);
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('Loading products...');
  const [added, setAdded] = useState('');

  useEffect(() => {
    api('/products').then(setAll).catch(() => {});
  }, []);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      api(`/products?${new URLSearchParams({ search, category })}`)
        .then(data => {
          if (current) {
            setList(data);
            setMessage(data.length ? '' : 'No products found.');
          }
        })
        .catch(e => current && setMessage(e.message));
    }, 300);

    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [search, category]);

  function addProduct(p) {
    add(p);
    setAdded(p.name + ' added to cart');
  }

  return (
    <>
      <section className="hero">
        <span>WELCOME TO SHOPEASY</span>
        <h1>Everything you need.<br />All in one place.</h1>
        <p>Discover everyday essentials at affordable prices.</p>
        <a href="#products" className="shop-btn">Shop Now</a>
      </section>

      <section id="products">
        <div className="section-heading">
          <h2>Explore Products</h2>
          <span>{list.length} products</span>
        </div>

        <div className="row filters">
          <input
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select value={category}
            onChange={e => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {[...new Set(all.map(p => p.category))].map(c =>
              <option key={c}>{c}</option>
            )}
          </select>
        </div>

        {message && <p>{message}</p>}
        {added && <p className="success-message">{added}</p>}

        <div className="grid">
          {list.map(p => (
            <article className="product-card" key={p._id}>
              {images[p.name] ? (
                <img
                  src={images[p.name]}
                  alt={p.name}
                  onError={e => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <div className="image-placeholder">ShopEasy</div>
              )}

              <div className="product-info">
                <span className="category">{p.category}</span>
                <h3>{p.name}</h3>
                <p className="stock">
                  {p.stock ? 'In stock' : 'Out of stock'}
                </p>
                <strong>₹{p.price.toLocaleString('en-IN')}</strong>
                <button
                  disabled={!p.stock}
                  onClick={() => addProduct(p)}>
                  {p.stock ? 'Add to cart' : 'Out of stock'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer>
      <b>ShopEasy</b>
      <p>Your everyday online shopping destination.</p>
      <small>© 2026 ShopEasy. All rights reserved.</small>
      </footer>
    </>
  );
}
