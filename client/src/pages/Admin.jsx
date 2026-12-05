import { useEffect, useState } from 'react';
import api, { imgUrl, onImgError } from '../api';

const STATUSES = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
const EMPTY = { name: '', description: '', price: '', category: '' };

export default function Admin() {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [image, setImage] = useState(null);
  const [editId, setEditId] = useState(null); // null = adding new dish
  const [fileKey, setFileKey] = useState(0);  // resets the file input
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/orders').then((r) => setOrders(r.data));
    api.get('/dishes?all=true').then((r) => setDishes(r.data));
  };
  useEffect(load, []);

  const resetForm = () => { setForm(EMPTY); setImage(null); setEditId(null); setFileKey((k) => k + 1); };

  const startEdit = (d) => {
    setEditId(d._id);
    setForm({ name: d.name, description: d.description || '', price: d.price, category: d.category || '' });
    setImage(null);
    setFileKey((k) => k + 1);
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveDish = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (image) fd.append('image', image);
    try {
      if (editId) await api.put(`/dishes/${editId}`, fd);
      else await api.post('/dishes', fd);
      setMsg(editId ? 'Dish updated!' : 'Dish added!');
      resetForm();
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to save dish');
    }
  };

  const updateStatus = async (id, status) => { await api.put(`/orders/${id}/status`, { status }); load(); };
  const setPayment = async (id, paymentStatus) => { await api.put(`/orders/${id}/payment`, { paymentStatus }); load(); };
  const toggle = async (id) => { await api.put(`/dishes/${id}/toggle`); load(); };
  const remove = async (id) => {
    if (window.confirm('Delete this dish?')) { await api.delete(`/dishes/${id}`); if (editId === id) resetForm(); load(); }
  };

  return (
    <>
      <h2>Admin Panel</h2>
      <div className="tabs">
        <button className={tab === 'orders' ? 'btn' : 'btn light'} onClick={() => setTab('orders')}>Orders ({orders.length})</button>
        <button className={tab === 'dishes' ? 'btn' : 'btn light'} onClick={() => setTab('dishes')}>Dishes ({dishes.length})</button>
      </div>

      {tab === 'orders' && (
        <>
          {orders.length === 0 && <p>No orders yet.</p>}
          {orders.map((o) => {
            const pay = o.paymentStatus || 'Pending';
            return (
              <div className="box" key={o._id}>
                <div className="row">
                  <strong>#{o._id.slice(-6).toUpperCase()} — {o.user?.name}</strong>
                  <select value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <p className="muted">{new Date(o.createdAt).toLocaleString()}</p>
                {o.items.map((i, idx) => <div key={idx}>{i.name} × {i.qty}</div>)}
                <p className="muted">
                  Subtotal ₹{o.subtotal || o.total} + Delivery {o.deliveryFee ? `₹${o.deliveryFee}` : 'FREE'}
                </p>
                <p><strong>Total: ₹{o.total}</strong></p>
                <div className="row">
                  <span>
                    {o.paymentMethod}{o.upiRef && ` — Ref: ${o.upiRef}`}{' '}
                    <span className={`pay ${pay}`}>{pay}</span>
                  </span>
                  <button className="btn light small" onClick={() => setPayment(o._id, pay === 'Paid' ? 'Pending' : 'Paid')}>
                    {pay === 'Paid' ? 'Mark Pending' : 'Mark Paid'}
                  </button>
                </div>
                <p className="muted">
                  {o.delivery.name}, {o.delivery.phone}<br />
                  {o.delivery.address} {o.delivery.landmark && `(${o.delivery.landmark})`} - {o.delivery.pincode}
                  {o.delivery.note && <><br />Note: {o.delivery.note}</>}
                </p>
              </div>
            );
          })}
        </>
      )}

      {tab === 'dishes' && (
        <>
          <form className="box" onSubmit={saveDish}>
            <h3>{editId ? 'Edit Dish' : 'Add New Dish'}</h3>
            {msg && <p className="muted">{msg}</p>}
            <input placeholder="Dish name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input type="number" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            <input placeholder="Category (e.g. Breakfast)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <label className="muted">{editId ? 'Change photo (max 2 MB, leave empty to keep current photo)' : 'Dish photo (max 2 MB)'}</label>
            <input key={fileKey} type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
            <div className="row" style={{ justifyContent: 'flex-start' }}>
              <button className="btn">{editId ? 'Save Changes' : 'Add Dish'}</button>
              {editId && <button type="button" className="btn light" onClick={resetForm}>Cancel</button>}
            </div>
          </form>

          {dishes.map((d) => (
            <div className="cart-item" key={d._id}>
              <img src={imgUrl(d)} alt={d.name} onError={onImgError} />
              <div className="grow">
                <h4>{d.name} — ₹{d.price}</h4>
                <p className="muted">{d.category} {!d.available && '(Hidden)'}</p>
              </div>
              <button className="btn light small" onClick={() => startEdit(d)}>Edit</button>
              <button className="btn light small" onClick={() => toggle(d._id)}>{d.available ? 'Hide' : 'Show'}</button>
              <button className="btn danger small" onClick={() => remove(d._id)}>Delete</button>
            </div>
          ))}
        </>
      )}
    </>
  );
}
