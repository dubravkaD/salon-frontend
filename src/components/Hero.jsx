import { Link } from "react-router-dom";
import "./Hero.css"
export default function Hero() {
  return (
    <section className="hero">
      <h2>Vaša lepota, Naša Strast</h2><br/>
      <p>
        Opustite se. Osvežite se. Obnovite se. Uživajte u svetu lepote i nege. <br/><br/>
        Prepustite se stručnim rukama i uživajte u našim luksuznim tretmanima.
      </p>
      <button><Link to="/zakazi"  style={{ textDecoration: 'none', color: 'inherit' }}>Zakažite Termin</Link></button>
    </section>
  );
}