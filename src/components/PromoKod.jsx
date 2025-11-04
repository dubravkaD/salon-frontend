import { Link } from "react-router-dom";
import "./PromoKod.css";

export default function PromoKod({promoKod}) {
  return (
    <div className="promo-kod-container">
        <h1>Hvala na rezervaciji</h1>
        <p>Vaša rezervacija je uspešno zabeležena</p>
        <div className="promo-section">
            <h2>Vaša promo-kod: <span className="promo-kod">{promoKod}</span></h2>
            <p className="promo-kod-text">
                Podelite ovaj kod sa porodicom i prijateljima <br/>
                Kada neko rezerviše koristeći Vaš kod, dobijate besplatnu masažu
            </p>
        </div>
        {/* <button><Link to="/" className="btn-nazad">Nazad na početnu stranicu</Link></button> */}
        <Link to="/" className="btn-nazad">Nazad na početnu stranicu</Link>
    </div>
  )
}
