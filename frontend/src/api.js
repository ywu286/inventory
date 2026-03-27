const API = 'http://localhost:3001';

export const login = async (data) => {
  const res = await fetch(API + '/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getItems = async (token) => {
  const res = await fetch(API + '/items', {
    headers: { Authorization: token },
  });
  return res.json();
};

export const addItem = (token, data) =>
  fetch(API + '/items/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify(data),
  });

export const removeItem = (token, data) =>
  fetch(API + '/items/remove', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify(data),
  });

export const createUser = (token, data) =>
  fetch(API + '/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify(data),
  });

export const getUsers = async (token) => {
  const res = await fetch(API + '/users', {
    headers: { Authorization: token },
  });
  return res.json();
};

export const deleteUser = (token, userId) =>
  fetch(API + '/users/' + userId, {
    method: 'DELETE',
    headers: { Authorization: token },
  });