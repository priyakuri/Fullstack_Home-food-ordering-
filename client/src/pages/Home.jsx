import { useEffect, useState } from 'react';
import api, { imgUrl, onImgError, BASE } from '../api';
import { useApp } from '../context/AppContext';

export default function Home() {
  const [dishes, setDishes] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const { addToCart } = useApp();

  const loadMenu = () => {
    setLoading(true);
    setError('');
    setSlow(false);
    const timer = setTimeout(() => setSlow(true), 4000);
    api.get('/dishes', { timeout: 70000 })
      .then((r) => setDishes(r.data))
      .catch((err) => setError(`Could not load the menu from ${BASE}. ${err.message}`))
      .finally(() => { clearTimeout(timer); setLoading(false); });
  };

  useEffect(loadMenu, []);

  const categories = ['All', ...new Set(dishes.map((d) => d.category))];
  const shown = dishes.filter(
    (d) => (category === 'All' || d.category === category) && d.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <h2>Fresh Home-Cooked Food</h2>
      <div className="filters">
        <input placeholder="Search dishes..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {loading && (
        <p>
          Loading menu...
          {slow && <span className="muted"> The server is waking up, this can take up to a minute the first time.</span>}
        </p>
      )}
      {error && (
        <div className="box">
          <p className="error">{error}</p>
          <button className="btn small" onClick={loadMenu}>Try again</button>
        </div>
      )}
      {!loading && !error && shown.length === 0 && <p>No dishes found.</p>}

      <div className="grid">
        {shown.map((d) => (
          <div className="card" key={d._id}>
            <img src={imgUrl(d)} alt={d.name} onError={onImgError} />
            <div className="card-body">
              <h3>{d.name}</h3>
              <p className="muted">{d.description}</p>
              <span className="tag">{d.category}</span>
              <div className="row">
                <strong>₹{d.price}</strong>
                <button className="btn" onClick={() => addToCart(d)}>Add to Cart</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
