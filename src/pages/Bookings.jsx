import { useEffect, useState } from "react"
import BookingView from "../components/BookingView"
import AuthForm from "../components/AuthForm"
import axios from "axios";
import "./Bookings.css";

export default function Bookings() {
    const [customer, setCustomer] = useState(null);
    const [usluge, setUsluge] = useState([]);

    useEffect(()=>{
        async function fetchUsluge() {
            try {
                const response = await axios.get(`http://localhost:5000/api/usluga`);
                // console.log(response.data);
                if(Array.isArray(response.data.data)){
                    setUsluge(response.data.data);
                }else{
                    setUsluge([]);
                }
            } catch (error) {
                setUsluge([]);
                console.error(error);
            }
        }
        fetchUsluge();
        // console.log(usluge);
    },[]);

  return (<div>
    {!customer ? (<AuthForm setCustomer={setCustomer}/>)  : (<BookingView customer={customer} usluge={usluge}/>)}
  </div>);
}
