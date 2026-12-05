import { useEffect, useState } from 'react';
import api, { imgUrl, onImgError, BASE } from '../api';
import { useApp } from '../context/AppContext';

export default function Home() {
  const [dishes, setDishes] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart } = useApp();

  useEffect(() => {
    api.get('/dishes')
      .then((r) => setDishes(r.data))
      .catch((err) => setError(`Could not load menu from ${BASE}/api/dishes. Reason: ${err.message}`))
      .finally(() => setLoading(false));
  }, []);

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

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && shown.length === 0 && <p>No dishes found.</p>}

      <div className="grid">
        {shown.map((d) => (
          <div className="card" key={d._id}>
            <img src={imgUrl(d.image)} alt={d.name} onError={onImgError} />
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
