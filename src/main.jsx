import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Home, Results, MyBookings } from "./pages";
import "swiper/css";
import "swiper/css/pagination";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <nav>
      <Link to="/" className="logo">Table Reservation</Link>
      <Link to="/">Find Restaurants</Link>
      <a href="/#locations">Locations</a>
      <Link to="/my-bookings">Reservations</Link>
      <Link to="/my-bookings" className="btn">My Bookings</Link>
    </nav>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/search" element={<Results />} />
      <Route path="/my-bookings" element={<MyBookings />} />
    </Routes>
    <footer>
      <h2>Download the Restaurant Booking App</h2>
      <p>© Table Reservation</p>
    </footer>
  </BrowserRouter>
);
