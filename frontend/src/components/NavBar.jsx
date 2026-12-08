import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  return (
    <header className="topbar">
      <Link className="brand" to="/">SwiftParcel<span>.</span></Link>
      <nav aria-label="Main navigation">
        {customer && <Link to="/book">Book parcel</Link>}
        {customer && <Link to="/my-parcels">My parcels</Link>}
        {role === 'agent' && <Link to="/agent">Agent panel</Link>}
        {customer ? (
          <button className="nav-action" onClick={logout}>Sign out</button>
        ) : (
          <Link to="/">Sign in</Link>
        )}
      </nav>
    </header>
  );
}
