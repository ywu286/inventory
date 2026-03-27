import { useState } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';

function App() {
  const [auth, setAuth] = useState(null);

  const logout = () => setAuth(null);

  return auth
    ? <Dashboard auth={auth} logout={logout} />
    : <Login setAuth={setAuth} />;
}

export default App;