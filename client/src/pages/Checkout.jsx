import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useApp } from '../context/AppContext';

export default function Checkout() {
  const { user, cart, total: subtotal, clearCart } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name, phone: user.phone || '', address: '', landmark: '', pincode: '', note: '',
  });
  const [config, setConfig] = useState({ deliveryFee: 0, freeAbove: 0, upiId: '' });
  const [method, setMethod] = useState('Cash on Delivery');
  const [upiRef, setUpiRef] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get('/orders/config').then((r) => setConfig(r.data)); }, []);

  const fee = subtotal >= config.freeAbove ? 0 : config.deliveryFee;
  const grandTotal = subtotal + fee;
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (cart.length === 0) return setError('Your cart is empty');
    setBusy(true);
    try {
      await api.post('/orders', {
        items: cart.map((i) => ({ dishId: i._id, qty: i.qty })),
        delivery: form,
        paymentMethod: method,
        upiRef,
      });
      clearCart();
      alert('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order');
    }
    setBusy(false);
  };

  return (
    <div className="two-col">
      <form className="box" onSubmit={placeOrder}>
        <h3>Delivery Details</h3>
        {error && <p className="error">{error}</p>}
        <input name="name" placeholder="Full name" value={form.name} onChange={change} required />
        <input name="phone" placeholder="Phone number" value={form.phone} onChange={change} required />
        <textarea name="address" placeholder="Full address" rows="3" value={form.address} onChange={change} required />
        <input name="landmark" placeholder="Landmark (optional)" value={form.landmark} onChange={change} />
        <input name="pincode" placeholder="Pincode" value={form.pincode} onChange={change} required />
        <textarea name="note" placeholder="Note for the cook (optional)" rows="2" value={form.note} onChange={change} />

        <h3>Payment</h3>
        <label className="radio">
          <input type="radio" checked={method === 'Cash on Delivery'} onChange={() => setMethod('Cash on Delivery')} />
          Cash on Delivery
        </label>
        <label className="radio">
          <input type="radio" checked={method === 'UPI'} onChange={() => setMethod('UPI')} />
          UPI (GPay / PhonePe / Paytm)
        </label>

        {method === 'UPI' && (
          <div className="upi-box">
            <p>1. Pay <strong>₹{grandTotal}</strong> to UPI ID:</p>
            <p className="upi-id">{config.upiId || 'UPI ID not set by cook'}</p>
            <p>2. Enter the UPI transaction ID / reference number:</p>
            <input placeholder="Transaction ID" value={upiRef} onChange={(e) => setUpiRef(e.target.value)} required />
            <p className="muted">The cook will confirm your payment after checking it.</p>
          </div>
        )}

        <button className="btn" disabled={busy}>{busy ? 'Placing...' : `Place Order (₹${grandTotal})`}</button>
      </form>

      <div className="box">
        <h3>Order Summary</h3>
        {cart.map((i) => (
          <div className="row" key={i._id}>
            <span>{i.name} × {i.qty}</span>
            <span>₹{i.price * i.qty}</span>
          </div>
        ))}
        <hr />
        <div className="row"><span>Subtotal</span><span>₹{subtotal}</span></div>
        <div className="row"><span>Delivery fee</span><span>{fee === 0 ? 'FREE' : `₹${fee}`}</span></div>
        {fee > 0 && <p className="muted">Free delivery on orders of ₹{config.freeAbove} or more</p>}
        <hr />
        <div className="row"><strong>Total</strong><strong>₹{grandTotal}</strong></div>
      </div>
    </div>
  );
}
