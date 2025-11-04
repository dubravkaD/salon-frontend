import axios from "axios";
import { useEffect, useState } from "react"
import CustomerForm from "../components/CustomerForm";
import BookingFormSubmit from "../components/BookingFormSubmit";
import PromoKod from "../components/PromoKod";

export default function CreateBooking() {
    const [step, setStep] = useState(1);
    const [usluge, setUsluge] = useState([]);
    const [kupac, setKupac] = useState({
        ime: "",
        prezime: "",
        email: "",
        emailPotvrda: "",
        kompanija: "",
        adresa1: "",
        adresa2: "",
        postanskiBroj: "",
        mesto: "",
        drzava: "",
    });
    const [createdKupac, setCreatedKupac] = useState({
        id: 0,
        token: "",
        promoKod: "",
    });
    const [promoKod, setPromoKod] = useState("");

    useEffect(()=>{
        async function fetchUsluge() {
            try {
                const response = await axios.get(`http://localhost:5000/api/usluga`);
                const u = response.data.data;
                setUsluge(u);
            } catch (error) {
                setUsluge([]);
                console.error(error);
            }
        }
        fetchUsluge();
    },[]);

    useEffect(()=>{console.log("CreateBooking usluge",usluge)},[usluge]);

    const handleNextStep = async () => {
        // setStep(2);
        console.log(kupac);
        const kupacData = {...kupac, postanskiBroj: Number(kupac.postanskiBroj) };
        console.log(kupacData);
        try {
            const response = await axios.post("http://localhost:5000/api/kupac", kupacData);
            const data = response.data.data;
            console.log("Data:", data);
            setCreatedKupac(data);
            setStep(2);
        } catch (error) {
            console.log("Greska pri ",error);
        }
    }

    const handleSubmit = async (data) => {
        const rezervacija = { ...data, kupacId: createdKupac.id};
        console.log(data);
        try {
            const response = await axios.post("http://localhost:5000/api/rezervacije", rezervacija);
            localStorage.setItem("token", createdKupac.token);
            setPromoKod(createdKupac.promoKod);
            setStep(3);
        } catch (error) {
            console.log("Gerska pri rezervaciji", error)
        }
    }

  return (
    <div>
        {/* CreateBooking */}
        {/* <CustomerForm formData={kupac} onSubmit={handleNextStep} setFormData={setKupac}/> */}
        {/* <BookingFormSubmit kupac={kupac} usluge={usluge} /> */}
        {step === 1 && <CustomerForm formData={kupac} onSubmit={handleNextStep} setFormData={setKupac}/>}
        {step === 2 && <BookingFormSubmit kupac={kupac} usluge={usluge} onSubmit={handleSubmit} />}
        {step === 3 && <PromoKod promoKod={promoKod}/>}
    </div>
  )
}
