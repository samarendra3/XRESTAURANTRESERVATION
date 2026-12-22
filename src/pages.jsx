import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import Search, { API } from "./Search";

const SLOTS = {
  Morning: ["09:00 AM", "10:00 AM", "11:30 AM"],
  Afternoon: ["12:00 PM", "01:30 PM", "03:00 PM"],
  Evening: ["05:00 PM", "06:30 PM", "08:00 PM"],
};

const readBookings = () => {
  try { return JSON.parse(localStorage.getItem("bookings")) || []; }
  catch { return []; }
};

const nextDays = () => Array.from({ length: 8 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return {
    key: d.toLocaleDateString("en-CA"),
    label: i === 0 ? "Today" : i === 1 ? "Tomorrow"
      : d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }),
  };
});

export function Home() {
  const offers = ["50% off lunch", "Super delicious food", "Weekend family offer", "Free dessert"];
  return (
    <main>
      <header className="hero">
        <p>Skip the wait at your favourite restaurant</p>
        <h1>Table Reservation</h1>
      </header>
      <section id="locations"><Search /></section>
      <Swiper modules={[Autoplay, Pagination]} pagination={{ clickable: true }} autoplay={{ delay: 3000 }}
        spaceBetween={16} slidesPerView={1} breakpoints={{ 600: { slidesPerView: 2 }, 960: { slidesPerView: 3 } }}>
        {offers.map((o) => <SwiperSlide key={o}><div className="offer">{o}</div></SwiperSlide>)}
      </Swiper>
      <section>
        <h2>Frequently asked questions</h2>
        <details><summary>How far ahead can I book?</summary>Up to 7 days from today.</details>
        <details><summary>Where can I see my reservations?</summary>On the My Bookings page.</details>
      </section>
    </main>
  );
}

function Card({ r, booking, children }) {
  return (
    <article className="card">
      <div className="row">
        <div>
          <h3>{r.restaurantName}</h3>
          <p>{r.address}</p>
          <p>{r.city}, {r.state}</p>
          <p className="rating">★ {r.rating}</p>
        </div>
        {booking && <strong>{booking}</strong>}
      </div>
      {children}
    </article>
  );
}

function Booking({ restaurant }) {
  const days = nextDays();
  const [day, setDay] = useState(days[0]);
  const [time, setTime] = useState("");
  const navigate = useNavigate();

  const confirm = () => {
    const booking = { ...restaurant, date: day.key, time };
    localStorage.setItem("bookings", JSON.stringify([...readBookings(), booking]));
    navigate("/my-bookings");
  };

  return (
    <div className="booking">
      <div className="chips">
        {days.map((d) => (
          <p key={d.key} className={d.key === day.key ? "on" : ""} onClick={() => { setDay(d); setTime(""); }}>{d.label}</p>
        ))}
      </div>
      {Object.entries(SLOTS).map(([period, times]) => (
        <div key={period} className="chips">
          <p className="period">{period}</p>
          {times.map((t) => (
            <button key={t} className={t === time ? "on" : ""} onClick={() => setTime(t)}>{t}</button>
          ))}
        </div>
      ))}
      <button className="btn" disabled={!time} onClick={confirm}>Confirm booking</button>
    </div>
  );
}

export function Results() {
  const [params] = useSearchParams();
  const state = params.get("state");
  const city = params.get("city");
  const [list, setList] = useState(null);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (!state || !city) return;
    const ctrl = new AbortController();
    setList(null); setError(false); setOpen(null);
    fetch(`${API}/restaurants?${new URLSearchParams({ state, city })}`, { signal: ctrl.signal })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setList)
      .catch(() => !ctrl.signal.aborted && setError(true));
    return () => ctrl.abort();
  }, [state, city]);

  return (
    <main>
      <Search key={state + city} initialState={state || ""} initialCity={city || ""} />
      {!state || !city ? <p>Choose a state and city, then search.</p>
        : error ? <p role="alert">Couldn't load restaurants. Search again or refresh.</p>
        : !list ? <p role="status">Loading restaurants… this can take up to a minute.</p>
        : (
          <>
            <h1>{list.length} restaurants available in {city}</h1>
            {list.map((r, i) => (
              <Card key={i} r={r}>
                <button className="btn" onClick={() => setOpen(open === i ? null : i)}>Book FREE Reservation</button>
                {open === i && <Booking restaurant={r} />}
              </Card>
            ))}
          </>
        )}
    </main>
  );
}

export function MyBookings() {
  const [bookings] = useState(readBookings);
  return (
    <main>
      <h1>My Bookings</h1>
      {!bookings.length && <p>No reservations yet. Find a restaurant to book your first table.</p>}
      {bookings.map((b, i) => <Card key={i} r={b} booking={`${b.date}, ${b.time}`} />)}
    </main>
  );
}
