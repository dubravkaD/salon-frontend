import axios from "axios";
import { useEffect, useState } from "react";
import "./BookingView.css";

export default function BookingView({customer, usluge}) {
  const [bookings, setBookings] = useState([]);
  const [promoInputs, setPromoInputs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    ukupno: "",
    status: "",
    promoKod: false,
    earlyBird: false,
    stavkaRezervacije: [], 
  });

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

  useEffect(()=>{
    async function fetchBookings() {
        try{
            const response = await axios.get(`http://localhost:5000/api/kupac/${customer.id}/rezervavije`);
            // console.log(response)
            const customerBookings = response.data.data; // object ceo
            const booking = customerBookings.rezervacija; // array -> object ima stavkaRezervacije [] -> usluga object
            const bookingItem = booking[0].stavkaRezervacije;
            console.log(customerBookings);
            console.log(booking);
            console.log(bookingItem);
            setBookings(booking);
        } catch(error){
            console.error("Error fetching data:", error);
        }
    }

    fetchBookings();
  },[]);

  const startEdit = (booking) => {
    setEditingId(booking.id);
    // setEditForm({ ...booking });
    setEditForm({
        ukupno: booking.ukupno,
        status: booking.status,
        promoKod: booking.promoKod,
        earlyBird: booking.earlyBird,
        stavkaRezervacije: booking.stavkaRezervacije.map((item) => ({
            ...item,
            terminLocal: item.termin.slice(0, 16),
            uslugaId: item.usluga.id,
        })),
    })
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({
        ukupno: "",
        status: "",
        promoKod: false,
        earlyBird: false,
        stavkaRezervacije: [],
    });
  };

//   const handleChange = (e) => {
//     setEditForm({ ...editForm, [e.target.name]: e.target.value });
//   };

  const saveEdit = () => {
    // setBookings(bookings.map(b => (b.id === editingId ? { ...editForm, id: editingId } : b)));
    // cancelEdit();
    console.log(editForm);
    const isValid = validateAllItems(editForm.stavkaRezervacije);

    if(!Object.values(error).every(val=>!val) || !isValid){
        window.alert("Rezervacija nije validna, proverite termine");
        return;
    }

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === editingId) {
            let total = editForm.ukupno;
            if(editForm.promoKod===true){total*=0.9}
          return {
            ...b,
            ukupno: total,
            status: editForm.status,
            promoKod: editForm.promoKod,
            earlyBird: editForm.earlyBird,
            stavkaRezervacije: editForm.stavkaRezervacije.map((item) => ({
              ...item,
              termin: new Date(item.terminLocal).toISOString(),
              usluga: usluge.find((u) => u.id === item.uslugaId) || item.usluga,
            })),
          };
        }
        return b;
      })
    );
    setEditingId(null);
  };

  const calculateUkupno = (stavke) => {
        const now = new Date();
        let ukupno = 0;
        let earlyBirdFound = false;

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

                const daysAhead = (new Date(jitem.terminLocal || jitem.termin) - now) / (1000 * 60 * 60 * 24);
                if (daysAhead >= 30) {
                    price *= 0.95;
                    earlyBirdFound = true; 
                }

                if (index === 1) {
                    price *= 0.9;
                }

                ukupno += price;
            });
        }
        return { newUkupno: Math.round(ukupno), earlyBird: earlyBirdFound };
  };

  const handleNestedChange = (index, field, value) => {
        const updated = [...editForm.stavkaRezervacije];
        const currentItem = updated[index];

        if (field === "uslugaId") {
            const selectedUsluga = usluge.find((u) => u.id === Number(value));
            currentItem.uslugaId = selectedUsluga.id;
            currentItem.usluga = selectedUsluga;
            // if (selectedUsluga) {
            //     updated[index] = {
            //         ...updated[index],
            //         uslugaId: selectedUsluga.id,
            //         usluga: selectedUsluga,
            //     };
            // }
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
        // } else {
        //     updated[index] = {
        //         ...updated[index],
        //         [field]: value,
        //     };
        // }

        const { newUkupno, earlyBird }  = calculateUkupno(updated);

        setEditForm({ ...editForm, stavkaRezervacije: updated, ukupno: newUkupno, earlyBird:earlyBird });
  };

    // const handleDeleteStavka = async (stavkaId, rezervacijaId) => {
    //     if (!window.confirm("Da li ste sigurni da želite da obrišete ovu stavku?")) return;

    //     try {
    //         // await axios.delete(`http://localhost:5000/api/stavka-rezervacije/${stavkaId}`);

    //         // Remove from local state
    //         setBookings(prev =>
    //         prev.map(r =>
    //             r.id === rezervacijaId
    //             ? {
    //                 ...r,
    //                 stavkaRezervacije: r.stavkaRezervacije.filter(s => s.id !== stavkaId)
    //                 }
    //             : r
    //         )
    //         );
    //     } catch (error) {
    //         console.error("Greška pri brisanju stavke:", error);
    //         alert("Greška pri brisanju stavke.");
    //     }
    // };


  const handleDeleteStavka = (stavkaId, rezervacijaId) => {
        if (!window.confirm("Da li ste sigurni da želite da obrišete ovu stavku?")) return;

        setBookings(prev =>
            prev.map(r =>
            r.id === rezervacijaId
                ? {
                    ...r,
                    stavkaRezervacije: r.stavkaRezervacije.filter(s => s.id !== stavkaId)
                }
                : r
            )
        );

        if (editingId === rezervacijaId) {
            const updatedStavke = editForm.stavkaRezervacije.filter(s => s.id !== stavkaId);
            const { newUkupno, earlyBird } = calculateUkupno(updatedStavke);
            setEditForm(prev => ({
                ...prev,
                stavkaRezervacije: prev.stavkaRezervacije.filter(s => s.id !== stavkaId),
                ukupno: newUkupno,
                earlyBird: earlyBird,
            }));
        }
  };


  const handleAddStavka = () => {
        const newStavka = {
            id: Date.now(),
            terminLocal: new Date().toISOString().slice(0,16),
            uslugaId: usluge[0].id,
            usluga: usluge[0],
            statusObrade: "NEIZMENJENA",
        };
        const updated = [...editForm.stavkaRezervacije, newStavka];
        const { newUkupno, earlyBird } = calculateUkupno(updated);
        setEditForm(prev => ({
            ...prev,
            stavkaRezervacije: [...prev.stavkaRezervacije, newStavka],
            ukupno: newUkupno,
            earlyBird: earlyBird
        }));
  };

  const handlePromoInputChange = (bookingId, value) => {
        setPromoInputs((prev) => ({
            ...prev,
            [bookingId]: value,
        }));
  };

  const saveSingleBooking = async (bookingId) => {
        const booking = bookings.find((b) => b.id === bookingId);
        if (!booking) return;
        const total = Number(booking.ukupno);
        const data = {
            ukupno: total,
            status: booking.status,
            promoKod: booking.promoKod,
            earlyBird: booking.earlyBird,
            stavkaRezervacije: booking.stavkaRezervacije.map(item => ({
                id: item.id,
                termin: item.termin,
                uslugaId: item.usluga?.id || item.uslugaId,
            })),
        };
        console.log("Save",data);
        try {
            await axios.put(`http://localhost:5000/api/rezervacije/${bookingId}`, data);
        } catch (error) {
            console.error("Greška prilikom čuvanja:", error);
        }
  };

  const applyPromoCodeTop = async (bookingId) => {
        const promoKod = promoInputs[bookingId];

        if (!promoKod || promoKod.trim() === "") {
            console.log("promoKod");
            return;
        }
        // console.log(promoKod);

        try {
            const response = await axios.post(`http://localhost:5000/api/kupac/promokod/check`, {
                kod: promoKod,
            });

            setBookings(prev =>
            prev.map(b =>
                b.id === bookingId
                ? {
                    ...b,
                    promoKod: true,
                    ukupno: b.ukupno*0.9,
                    }
                : b
            )
            );
        } catch (error) {
            console.error("Greška pri promo kodu:", error);
        }
  }

  const cancelBooking = async (bookingId) => {
        if (!window.confirm("Da li ste sigurni da želite da otkažete ovu rezervaciju?")) return;

        const booking = bookings.find((b) => b.id === bookingId);
        if (!booking) return;
        const total = Number(booking.ukupno);
        const data = {
            ukupno: total,
            status: "OTKAZANO",
            promoKod: booking.promoKod,
            earlyBird: booking.earlyBird,
            stavkaRezervacije: booking.stavkaRezervacije.map(item => ({
                id: item.id,
                termin: item.termin,
                uslugaId: item.usluga?.id || item.uslugaId,
            })),
        };
        console.log(data);
        try {
            await axios.put(`http://localhost:5000/api/rezervacije/${bookingId}`,data);

            setBookings((prev) =>
                prev.map((b) =>
                    b.id === bookingId ? { ...b, status: "OTKAZANO" } : b
                )
            );
            localStorage.setItem("token","");
        } catch (error) {
            console.error("Greška prilikom otkazivanja:", error);
        }
  };

  return (
    <div className="bookings-list-container">
      <h2>{!customer? "": (customer.ime +" "+customer.prezime)} - Rezervacije:</h2>

      <div className="table-card">
        <table>
        <thead>
          <tr>
            <th>Kreirano</th>
            <th>Ukupno</th>
            <th>Status</th>
            <th>Early bird</th>
            <th>Promo-kod</th>
            <th>Broj stavki</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td>{new Date(b.kreirano).toLocaleString()}</td>
              <td>{b.ukupno} RSD</td>
              <td>{b.status}</td>
              <td>{b.earlyBird ? "Da" : "Ne"}</td>
              <td>{b.promoKod ? "Da" : "Ne"}</td>
              <td>{b.stavkaRezervacije.length}</td>
              <td>
                {b.status === "OTKAZANO" ? (<>
                {/* <button onClick={() => saveSingleBooking(b.id)}>Sačuvaj</button> */}
                </>) : (<>
                    <button onClick={() => startEdit(b)}>Izmeni</button>
                    <button onClick={() => saveSingleBooking(b.id)}>Sačuvaj</button>
                    <button
                        onClick={() => cancelBooking(b.id)} className="cancel-button"
                        style={{ marginLeft: "0.5rem", backgroundColor: "#f44336", color: "white" }}
                        >
                        Otkaži
                    </button>
                    {b.promoKod===true? <></> : (<>
                      <div>
                        <input
                          className="promo-input"
                            type="text"
                            value={promoInputs[b.id] || ""}
                            onChange={(e) => handlePromoInputChange(b.id, e.target.value)}
                            placeholder="Promo kod"
                        />
                        <button onClick={() => applyPromoCodeTop(b.id)}>
                            Primeni
                        </button>
                      </div>
                    </>)}
                    
                </>) }
                
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>

      {editingId && (
        <>
          <h3>Izmeni stavke rezervacije</h3>
          <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Termin</th>
                <th>Usluga</th>
                <th>Kategorija</th>
                <th>Cena</th>
                <th>Trajanje (min)</th>
                <th>Radno vreme</th>
                <th>Akcije</th>
              </tr>
            </thead>
            <tbody>
              {editForm.stavkaRezervacije.map((item, idx) => (
                <tr key={item.id}>
                  <td>
                    <input
                      type="datetime-local"
                      value={item.terminLocal}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => handleNestedChange(idx, "terminLocal", e.target.value)}
                    /><br/>
                    {error[idx] && <span className="error">{error[idx]}</span>}
                  </td>
                  <td>
                    <select
                      value={item.uslugaId}
                      onChange={(e) => handleNestedChange(idx, "uslugaId", e.target.value)}
                    >
                      <option value="">Izaberi uslugu</option>
                      {usluge.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.naziv}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{item.usluga?.kategorija.replace("_"," ") || "-"}</td>
                  <td>{item.usluga?.cena || "-"}</td>
                  <td>{item.usluga?.trajanje || "-"}</td>
                  <td>
                    {item.usluga?.vremeOd} - {item.usluga?.vremeDo}
                  </td>
                  <td>
                    <button onClick={() => handleDeleteStavka(item.id, editingId)}>Obriši</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
                <tr>
                    <td colSpan={7}>
                        <button onClick={() => handleAddStavka(editingId)}>Dodaj novu stavku</button>
                    </td>
                </tr>
            </tfoot>
          </table></div>
          <button onClick={saveEdit}>Sačuvaj</button>
          <button onClick={cancelEdit} style={{ marginLeft: "1rem" }}>
            Otkaži
          </button>
        </>
      )}
      <br/>
    </div>
  );
}
