import { useEffect, useState } from 'react';
import api from '../api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { api.get('/orders/my').then((r) => setOrders(r.data)); }, []);

  return (
    <>
      <h2>My Orders</h2>
      {orders.length === 0 && <p>You have not placed any orders yet.</p>}
      {orders.map((o) => (
        <div className="box" key={o._id}>
          <div className="row">
            <strong>Order #{o._id.slice(-6).toUpperCase()}</strong>
            <span className={`status ${o.status.replace(/\s/g, '')}`}>{o.status}</span>
          </div>
          <p className="muted">{new Date(o.createdAt).toLocaleString()}</p>
          {o.items.map((i, idx) => (
            <div className="row" key={idx}><span>{i.name} × {i.qty}</span><span>₹{i.price * i.qty}</span></div>
          ))}
          <hr />
          <div className="row"><span>Subtotal</span><span>₹{o.subtotal || o.total}</span></div>
          <div className="row"><span>Delivery fee</span><span>{o.deliveryFee ? `₹${o.deliveryFee}` : 'FREE'}</span></div>
          <div className="row"><strong>Total</strong><strong>₹{o.total}</strong></div>
          <div className="row">
            <span>{o.paymentMethod}{o.upiRef && ` (Ref: ${o.upiRef})`}</span>
            <span className={`pay ${o.paymentStatus || 'Pending'}`}>Payment: {o.paymentStatus || 'Pending'}</span>
          </div>
          <p className="muted">
            Deliver to: {o.delivery.name}, {o.delivery.address}
            {o.delivery.landmark && `, ${o.delivery.landmark}`} - {o.delivery.pincode} | {o.delivery.phone}
          </p>
        </div>
      ))}
    </>
  );
}
