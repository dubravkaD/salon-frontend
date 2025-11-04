import { useState } from "react";
import axios from "axios";
import "./AuthForm.css";

export default function AuthForm({setCustomer}) {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // localStorage.setItem("token","");
    
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Nema tokena");
      return;
    }
    
    if (!isValidEmail(email)) {
        setError("Unesite ispravnu email adresu.");
        return;
    }

    try {
      const response = await axios.post(
        'http://localhost:5000/api/kupac/auth',
        { "email":email, "token": token },
        // {
        //   headers: {
        //     "Authorization": `Bearer ${token}`,
        //     "Content-Type": "application/json"
        //   },
        // }
      );
      // console.log(response);
        setSuccess("Uspešna prijava");
        setError("");
        setCustomer(response.data.data);
        localStorage.setItem("token", response.data.data.token);
        // setCustomer(response.data.data);
    } catch (err) {
      console.log(err);
      setError("Greška pri autentifikaciji");
      setSuccess("");
    }
  };

  return (
    <div className="auth-form-container">
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Email adresa:
          <input
            type="email"
            value={email}
            onChange={(e) => {setEmail(e.target.value)}}
            required
          />
        </label>
        <button type="submit">Prijavi se</button>
        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}
      </form>
    </div>
  );
}
