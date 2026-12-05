import { createContext, useContext, useState, useEffect } from 'react';

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [cart, setCart] = useState(JSON.parse(localStorage.getItem('cart') || '[]'));

  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);

  const login = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const addToCart = (dish) =>
    setCart((c) => {
      const found = c.find((i) => i._id === dish._id);
      return found
        ? c.map((i) => (i._id === dish._id ? { ...i, qty: i.qty + 1 } : i))
        : [...c, { ...dish, qty: 1 }];
    });
  const changeQty = (id, diff) =>
    setCart((c) => c.map((i) => (i._id === id ? { ...i, qty: i.qty + diff } : i)).filter((i) => i.qty > 0));
  const clearCart = () => setCart([]);

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <Ctx.Provider value={{ user, login, logout, cart, addToCart, changeQty, clearCart, total, count }}>
      {children}
    </Ctx.Provider>
  );
}
