import "./App.css";
import AuthForm from "./components/AuthForm";
import Bookings from "./pages/Bookings";
import BookingView from "./components/BookingView";
import CreateBooking from "./pages/CreateBooking";
import CustomerForm from "./components/CustomerForm";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import { Route, Routes } from "react-router-dom";
import PromoKod from "./components/PromoKod";

function App() {
  return (
    <>
      {/* <PromoKod promoKod={"789"}/> */}
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/zakazi" element={<CreateBooking />} />
        <Route path="/rezervacija" element={<Bookings />} />
      </Routes>
      <Footer />
      {/* <Home /> */}
      {/* <CreateBooking /> */}
      {/* <CustomerForm /> */}
      {/* <AuthForm/> */}
      {/* <Bookings /> */}
    </>
  );
}

export default App;
