import { useState } from "react";
import "./CustomerForm.css";

function CustomerForm({formData, setFormData, onSubmit}) {
    const [errors, setErrors] = useState({});

    const errorMessages = {
        imeRequired: "Ime je obavezno",
        prezimeRequired: "Prezime je obavezno",
        emailRequired: "Email je obavezan",
        emailPotvrdaRequired: "Potvrda emaila je obavezna",
        emailInvalid: "Email nije validan",
        emailMismatch: "Email adrese se ne poklapaju",
        adresa1Required: "Adresa 1 je obavezna",
        postanskiBrojRequired: "Poštanski broj je obavezan",
        postanskiBrojInvalid: "Unesite validan poštanski broj",
        mestoRequired: "Mesto je obavezno",
        drzavaRequired: "Država je obavezna",
    };

    const validate = () => {
        const errs = {};

        if (!formData.ime.trim()) errs.ime = errorMessages.imeRequired;
        if (!formData.prezime.trim()) errs.prezime = errorMessages.prezimeRequired;

        if (!formData.email.trim()) {
        errs.email = errorMessages.emailRequired;
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        errs.email = errorMessages.emailInvalid;
        }

        if (!formData.emailPotvrda.trim()) {
        errs.emailPotvrda = errorMessages.emailPotvrdaRequired;
        } else if (formData.email !== formData.emailPotvrda) {
        errs.emailPotvrda = errorMessages.emailMismatch;
        }

        if (!formData.adresa1.trim()) errs.adresa1 = errorMessages.adresa1Required;

        if (!formData.postanskiBroj) {
        errs.postanskiBroj = errorMessages.postanskiBrojRequired;
        } else if (
            isNaN(formData.postanskiBroj) ||
            Number(formData.postanskiBroj) < 10000||
            Number(formData.postanskiBroj) > 99999
        ) {
        errs.postanskiBroj = errorMessages.postanskiBrojInvalid;
        }

        if (!formData.mesto.trim()) errs.mesto = errorMessages.mestoRequired;
        if (!formData.drzava.trim()) errs.drzava = errorMessages.drzavaRequired;

        return errs;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit= (e) => {
        e.preventDefault();
        const errs = validate();
        setErrors(errs);
        if (Object.keys(errs).length === 0) {
            // console.log(formData);
            onSubmit(formData);
        }
    };

  return (
    <div className="customer-container">
        <div className="customer-form-container">
            <h2>Kreiraj Kupca</h2>
            <form onSubmit={handleSubmit} noValidate>
                <label>
                    Ime
                    <input type="text" name="ime" value={formData?.ime} onChange={handleChange} />
                    {errors.ime && <span className="error">{errors.ime}</span>}
                </label>

                <label>
                    Prezime
                    <input type="text" name="prezime" value={formData?.prezime} onChange={handleChange} />
                    {errors.prezime && <span className="error">{errors.prezime}</span>}
                </label>

                <label>
                    Email
                    <input type="email" name="email" value={formData?.email} onChange={handleChange} />
                    {errors.email && <span className="error">{errors.email}</span>}
                </label>

                <label>
                    Potvrdi Email
                    <input
                    type="email"
                    name="emailPotvrda"
                    value={formData?.emailPotvrda}
                    onChange={handleChange}
                    />
                    {errors.emailPotvrda && <span className="error">{errors.emailPotvrda}</span>}
                </label>

                <label>
                    Kompanija
                    <input type="text" name="kompanija" value={formData?.kompanija} onChange={handleChange} />
                </label>

                <label>
                    Adresa 1
                    <input type="text" name="adresa1" value={formData?.adresa1} onChange={handleChange} />
                    {errors.adresa1 && <span className="error">{errors.adresa1}</span>}
                </label>

                <label>
                    Adresa 2
                    <input type="text" name="adresa2" value={formData?.adresa2} onChange={handleChange} />
                </label>

                <label>
                    Poštanski Broj
                    <input type="number" name="postanskiBroj"  value={formData?.postanskiBroj} onChange={handleChange} min={10000} max={99999} />
                    {errors.postanskiBroj && <span className="error">{errors.postanskiBroj}</span>}
                </label>

                <label>
                    Mesto
                    <input type="text" name="mesto" value={formData?.mesto} onChange={handleChange} />
                    {errors.mesto && <span className="error">{errors.mesto}</span>}
                </label>

                <label>
                    Država
                    <input type="text" name="drzava" value={formData?.drzava} onChange={handleChange} />
                    {errors.drzava && <span className="error">{errors.drzava}</span>}
                </label>

                <button type="submit">Nastavi dalje</button>
            </form>
        </div>
    </div>
  );
}

export default CustomerForm