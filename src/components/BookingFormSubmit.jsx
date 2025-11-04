import axios from "axios";
import { useState } from "react";
import "./BookingFormSubmit.css";

function BookingFormSubmit({ kupac, usluge, onSubmit }) {
  const [stavke, setStavke] = useState([]);
  const [ukupno, setUkupno] = useState(0);
  const [earlyBird, setEarlyBird] = useState(false);
  const [promoKod, setPromoKod] = useState({ isApply: false, text: ""});
  const [error, setError] = useState([]);

  const validateAllItems = (items) => {
        const newErrors = items.map(item => {
            const isValid = isValidTermin(
            item.terminLocal,
            item.usluga?.vremeOd,
            item.usluga?.vremeDo
            );
            return isValid ? "" : "Termin mora biti radnim danom i u okviru dostupnog vremena usluge";
        });

        setError(newErrors);

        return newErrors.every(error => error === "");
  };

  const isValidTermin = (termin, vremeOd, vremeDo) => {
    if (!termin || !vremeOd || !vremeDo) return false;

    const date = new Date(termin);
    const day = date.getDay();
    if (day === 0 || day === 6) return false;

    const hours = date.getHours();
    const minutes = date.getMinutes();
    const terminMinutes = hours * 60 + minutes;

    const [startH, startM] = vremeOd.split(":").map(Number);
    const [endH, endM] = vremeDo.split(":").map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    return terminMinutes >= startMinutes && terminMinutes <= endMinutes;
  };

  const calculateUkupno = (stavke) => {
    const now = new Date();
    let total = 0;
    let early = false;

    const grouped = {};
    stavke.forEach(item => {
      const category = item.usluga?.kategorija || "unknown";
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(item);
    });

    for (const cat in grouped) {
      grouped[cat].forEach((jitem, index) => {
        let cena = jitem.usluga?.cena || 0;
        let price = Number(cena);

        const daysAhead =
          (new Date(jitem.terminLocal || jitem.termin) - now) / (1000 * 60 * 60 * 24);
        if (daysAhead >= 30) {
          price *= 0.95;
          early = true;
        }

        if (index === 1) {
          price *= 0.9;
        }

        total += price;
      });
    }

    return { newUkupno: Math.round(total), early: early };
  };

  function updateBookingState(updatedStavke) {
        const { newUkupno, early } = calculateUkupno(updatedStavke);
        let tot = newUkupno;
        if (promoKod.isApply === true) {
            tot = Math.round(tot * 0.9);
        }

        setStavke(updatedStavke);
        setUkupno(tot);
        setEarlyBird(early);
  }

  const addBookingItem = () => {
    const defaultUsluga = usluge[0];
    const now = new Date().toISOString().slice(0, 16);

    const newItem = {
      id: new Date() + Math.random(),
      uslugaId: defaultUsluga.id,
      usluga: defaultUsluga,
      terminLocal: now,
    };

    const updated = [...stavke, newItem];
    updateBookingState(updated);
  };

  const removeBookingItem = (index) => {
    const updated = stavke.filter((_, i) => i !== index);
    const updatedErrors = error.filter((_, i) => i !== index);
    setError(updatedErrors);
    updateBookingState(updated);
  };

  const handleBookingItemChange = (index, field, value) => {
    const updated = [...stavke];
    const currentItem = updated[index];

    if (field === "uslugaId") {
      const selectedUsluga = usluge.find((u) => u.id === Number(value));
        currentItem.uslugaId = selectedUsluga.id;
        currentItem.usluga = selectedUsluga;

        if (currentItem.terminLocal) {
            const isValid = isValidTermin(
                currentItem.terminLocal,
                selectedUsluga.vremeOd,
                selectedUsluga.vremeDo
            );
            if (!isValid) {
                const updatedErrors = [...error];
                updatedErrors[index] = "Termin mora biti radnim danom i u okviru dostupnog vremena usluge";
                setError(updatedErrors);
                return;
            } else{
                const updatedErrors = [...error];
                updatedErrors[index] = "";
                setError(updatedErrors);
            }
        }
    } else if (field === "terminLocal") {
        const terminValue = value;
        const valid = isValidTermin(value, currentItem.usluga?.vremeOd, currentItem.usluga?.vremeDo);
        if (!valid) {
            const updatedErrors = [...error];
            updatedErrors[index] = "Termin mora biti radnim danom i u okviru dostupnog vremena usluge";
            setError(updatedErrors);
            return;
        } else{
            const updatedErrors = [...error];
            updatedErrors[index] = "";
            setError(updatedErrors);
        }
        currentItem.terminLocal = terminValue;
    } 
    updated[index] = currentItem;
    updateBookingState(updated);
    
  };

  const handlePromoChange = (e) => {
    const newPromo = e.target.value;
    setPromoKod({...promoKod, text:newPromo});
    const { newUkupno, early } = calculateUkupno(stavke);
    setUkupno(newUkupno);
    setEarlyBird(early);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isValid = validateAllItems(stavke);

    if(!Object.values(error).every(val=>!val) || !isValid){
        window.alert("Rezervacija nije validna, proverite termine");
        return;
    }

    const data = {
      kupacId: kupac.id,
      promoKod: promoKod.isApply,
      earlyBird,
      ukupno,
      stavkaRezervacije: stavke.map(item => ({
        termin: new Date(item.terminLocal).toISOString(),
        uslugaId: item.uslugaId,
      })),
    };

    // console.log("Submitting:", kupac);
    onSubmit(data);

    // try {
    //   await axios.post("http://localhost:5000/api/rezervacija", data);
    //   setBookingItems([]);
    //   setUkupno(0);
    //   setEarlyBird(false);
    //   setPromoKod({isApply:false,text:""});
    // } catch (err) {
    //   console.error("Greška:", err);
    // }
  };

  const applyPromoCodeTop = async () => {
      if(stavke.length===0) return;
      const text = promoKod.text;

      if (!text || text.trim() === "") {
        console.log("text promo kod");
        return;
      }
      if(promoKod.isApply){
        return;
      }
        // console.log(text);

      try {
            const response = await axios.post(`http://localhost:5000/api/kupac/promokod/check`, {
                promoKod: text,
            });
              const newValue = Math.round(ukupno * 0.9)
              setUkupno(newValue)
              setPromoKod({...promoKod, isApply: true});
            
      } catch (error) {
        console.error("Greška pri promo kodu:", error);
      }
  };

  return (
    <div className="booking-form-container">
    <form onSubmit={handleSubmit}>
      <h2>Nova rezervacija za: {kupac?.ime} {kupac?.prezime}</h2>

        <div className="promo-section">
            <label>Promo kod</label>
            <div className="promo-input-group">
                <input
                  type="text"
                  value={promoKod.text}
                  onChange={handlePromoChange}
                  placeholder="Promo kod"
                  style={{ width: "100px" }}
                /><br/>
                <button type="button" className="secondary" onClick={applyPromoCodeTop}>
                Primeni
                </button>
          </div>
        </div>

    <br/>
    
      <div className="book-form-container">
        <table>
          <thead>
            <tr>
              <th>Termin</th>
              <th>Usluga</th>
              <th>Kategorija</th>
              <th>Cena</th>
              <th>Trajanje</th>
              <th>Dostupno vreme</th>
              <th>Ukloni</th>
            </tr>
          </thead>
          <tbody>
            {stavke.map((item, index) => (
              <tr key={item.id}>
                <td>
                  <input
                    type="datetime-local"
                    value={item.terminLocal}
                    onChange={(e) =>
                      handleBookingItemChange(index, "terminLocal", e.target.value)
                    }
                    required
                  /><br/>
                  {error[index] && <span className="error">{error[index]}</span>}
                </td>
                <td>
                  <select
                    value={item.uslugaId}
                    onChange={(e) =>
                      handleBookingItemChange(index, "uslugaId", e.target.value)
                    }
                  >
                    {usluge.map((u) => (
                      <option key={u.id} value={u.id}>{u.naziv}</option>
                    ))}
                  </select>
                </td>
                <td>{item.usluga?.kategorija?.replace("_", " ")}</td>
                <td>{item.usluga?.cena} RSD</td>
                <td>{item.usluga?.trajanje} min</td>
                <td>{item.usluga?.vremeOd} - {item.usluga?.vremeDo}</td>
                <td>
                  <button type="button" className="secondary" onClick={() => removeBookingItem(index)}>
                    Ukloni
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
          <br/>
        
        <button type="button" className="secondary" onClick={addBookingItem} style={{ marginBottom: "1rem" }}>
          Dodaj stavku
        </button>
      </div>

      <div className="summary">
        Ukupno: {ukupno} RSD<br />
        Early Bird: {earlyBird ? "Da" : "Ne"}<br />
        Promo Kod: {promoKod.isApply ? "Da" : "Ne"}
      </div>

      <div>
        <button type="submit"  className="secondary" disabled={!stavke.length}>
           Rezerviši
        </button>
      </div>
    </form>
    </div>
  );
}

export default BookingFormSubmit;
