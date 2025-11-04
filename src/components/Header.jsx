import './Header.css'
import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header>
      <h1>
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}
        >Salon
        </Link>
        </h1>
      <nav>
        <Link to="/">Početna</Link>
        <Link to="/zakazi">Zakažite termin</Link>
        <Link to="/rezervacija">Rezervacija</Link>
        {/* <Link to="/customer">Create Customer</Link> */}
      </nav>
    </header>
  );
}