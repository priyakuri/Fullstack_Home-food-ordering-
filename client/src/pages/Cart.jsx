import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { imgUrl, onImgError } from '../api';

export default function Cart() {
  const { cart, changeQty, total } = useApp();
  const navigate = useNavigate();

  if (cart.length === 0)
    return (
      <div className="box center">
        <h3>Your cart is empty</h3>
        <br />
        <Link to="/" className="btn">Browse Menu</Link>
      </div>
    );

  return (
    <>
      <h2>Your Cart</h2>
      {cart.map((i) => (
        <div className="cart-item" key={i._id}>
          <img src={imgUrl(i.image)} alt={i.name} onError={onImgError} />
          <div className="grow">
            <h4>{i.name}</h4>
            <p className="muted">₹{i.price} each</p>
          </div>
          <div className="qty">
            <button onClick={() => changeQty(i._id, -1)}>−</button>
            <span>{i.qty}</span>
            <button onClick={() => changeQty(i._id, 1)}>+</button>
          </div>
          <strong>₹{i.price * i.qty}</strong>
        </div>
      ))}
      <div className="box right">
        <h3>Total: ₹{total}</h3>
        <br />
        <button className="btn" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
      </div>
    </>
  );
}
