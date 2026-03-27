import { useEffect, useState } from 'react';
import { getItems, addItem, removeItem, createUser, getUsers, deleteUser } from './api';
import './Dashboard.css';

export default function Dashboard({ auth, logout }) {
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [addingItem, setAddingItem] = useState(null);
  const [removingItem, setRemovingItem] = useState(null);
  const [newItem, setNewItem] = useState({ name: '', quantity: '', price: '' });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const load = async () => {
    const data = await getItems(auth.token);
    setItems(data);
  };

  const loadUsers = async () => {
    const data = await getUsers(auth.token);
    setUsers(data);
  };

  useEffect(() => { 
    load();
    if (auth.role === 'admin') {
      loadUsers();
    }
  }, []);

  const handleAddQuantity = async (itemName, quantity) => {
    await addItem(auth.token, {
      name: itemName,
      quantity: parseInt(quantity),
      price: items.find(i => i.name === itemName).price,
      date: new Date()
    });
    setAddingItem(null);
    load();
  };

  const handleRemoveQuantity = async (itemName, quantity) => {
    await removeItem(auth.token, {
      name: itemName,
      quantity: parseInt(quantity)
    });
    setRemovingItem(null);
    load();
  };

  const handleAddNewItem = async () => {
    if (newItem.name && newItem.quantity && newItem.price) {
      await addItem(auth.token, {
        name: newItem.name,
        quantity: parseInt(newItem.quantity),
        price: parseFloat(newItem.price),
        date: new Date()
      });
      setNewItem({ name: '', quantity: '', price: '' });
      load();
    }
  };

  const handleCreateUser = async () => {
    if (username && password) {
      await createUser(auth.token, {
        username,
        password,
        role: 'user'
      });
      setUsername('');
      setPassword('');
      loadUsers();
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      await deleteUser(auth.token, userId);
      loadUsers();
    }
  };

  return (
    <div className="dashboard">
      <div className="header">
        <h1>Inventory Management</h1>
        <div className="user-info">
          <span>
            User: {auth.username}
            {auth.role === 'admin' && <span className="admin-badge">ADMIN</span>}
          </span>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="content">
        <div className="section">
          <h2>Items</h2>
          <table className="items-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(i => (
                <tr key={i.name}>
                  <td>{i.name}</td>
                  <td>{i.quantity}</td>
                  <td>${i.price}</td>
                  <td>{new Date(i.earliestDate).toLocaleDateString()}</td>
                  <td className="actions">
                    <button onClick={() => setAddingItem(i.name)}>Add</button>
                    <button onClick={() => setRemovingItem(i.name)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {addingItem && (
            <div className="input-row">
              <label>Quantity to add:</label>
              <input type="number" placeholder="Enter quantity" id="addQty" />
              <button onClick={() => {
                const qty = document.getElementById('addQty').value;
                if (qty) handleAddQuantity(addingItem, qty);
              }}>Confirm</button>
              <button onClick={() => setAddingItem(null)}>Cancel</button>
            </div>
          )}

          {removingItem && (
            <div className="input-row">
              <label>Quantity to remove:</label>
              <input type="number" placeholder="Enter quantity" id="removeQty" />
              <button onClick={() => {
                const qty = document.getElementById('removeQty').value;
                if (qty) handleRemoveQuantity(removingItem, qty);
              }}>Confirm</button>
              <button onClick={() => setRemovingItem(null)}>Cancel</button>
            </div>
          )}
        </div>

        <div className="section">
          <h2>Add New Item</h2>
          <div className="form-group">
            <input
              type="text"
              placeholder="Item name"
              value={newItem.name}
              onChange={e => setNewItem({...newItem, name: e.target.value})}
            />
            <input
              type="number"
              placeholder="Quantity"
              value={newItem.quantity}
              onChange={e => setNewItem({...newItem, quantity: e.target.value})}
            />
            <input
              type="number"
              placeholder="Price"
              step="0.01"
              value={newItem.price}
              onChange={e => setNewItem({...newItem, price: e.target.value})}
            />
            <button onClick={handleAddNewItem}>Add Item</button>
          </div>
        </div>

        {auth.role === 'admin' && (
          <div className="section">
            <h2>User Management</h2>
            
            <div className="subsection">
              <h3>Create New User</h3>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button onClick={handleCreateUser}>Create User</button>
              </div>
            </div>

            <div className="subsection">
              <h3>All Users</h3>
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td>{u.username}</td>
                      <td><span className={`role-badge ${u.role}`}>{u.role}</span></td>
                      <td>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDeleteUser(u._id)}
                          disabled={u.username === auth.username}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}