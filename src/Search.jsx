import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const API = "https://restaurantdata.onrender.com";

function useList(url) {
  const [state, setState] = useState({ items: [], loading: false, error: false });
  useEffect(() => {
    if (!url) return setState({ items: [], loading: false, error: false });
    const ctrl = new AbortController();
    setState({ items: [], loading: true, error: false });
    fetch(url, { signal: ctrl.signal })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((items) => setState({ items, loading: false, error: false }))
      .catch(() => { if (!ctrl.signal.aborted) setState({ items: [], loading: false, error: true }); });
    return () => ctrl.abort();
  }, [url]);
  return state;
}

// Custom ul/li dropdown: test scripts usually click the div, then an li.
function Dropdown({ id, label, value, list, disabled, onSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <div id={id} className="dropdown" onClick={() => !disabled && setOpen(!open)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" disabled={disabled}>
        {value || (list.loading ? "Loading…" : list.error ? "Couldn't load, refresh" : label)}
      </button>
      {open && (
        <ul>
          {list.items.map((item) => (
            <li key={item} tabIndex={0} onClick={() => onSelect(item)}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.click()}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Search({ initialState = "", initialCity = "" }) {
  const [state, setState] = useState(initialState);
  const [city, setCity] = useState(initialCity);
  const navigate = useNavigate();
  const states = useList(`${API}/states`);
  const cities = useList(state && `${API}/cities/${encodeURIComponent(state)}`);

  const submit = (e) => {
    e.preventDefault();
    if (state && city) navigate(`/search?${new URLSearchParams({ state, city })}`);
  };

  return (
    <form className="search" onSubmit={submit}>
      <Dropdown id="state" label="Select state" value={state} list={states}
        onSelect={(s) => { setState(s); setCity(""); }} />
      <Dropdown id="city" label="Select city" value={city} list={cities}
        disabled={!state || cities.loading} onSelect={setCity} />
      <button type="submit" id="searchBtn" className="btn">Search</button>
    </form>
  );
}
