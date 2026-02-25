import React, { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/appointments";

function App() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", date: "", time: "" });
  const [message, setMessage] = useState("");

  // Φόρτωση appointments από backend
  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => setAppointments(data))
      .catch(err => console.error(err));
  }, []);

  // Αλλαγή τιμών form
  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Υποβολή νέου appointment
  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        const newAppointment = await res.json();
        setAppointments([...appointments, newAppointment.appointment]);
        setForm({ name: "", phone: "", date: "", time: "" });
        setMessage("Appointment created successfully!");
        setTimeout(() => setMessage(""), 3000); // εξαφανίζεται μετά από 3 δευτ.
      } else {
        setMessage("Error creating appointment.");
      }
    } catch (err) {
      console.error(err);
      setMessage("Error creating appointment.");
    }
  };

  return (
    <div className="container">
      <h1>Appointments</h1>

      {message && <p>{message}</p>}

      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} required />
        <input name="date" type="date" value={form.date} onChange={handleChange} required />
        <input name="time" type="time" value={form.time} onChange={handleChange} required />
        <button type="submit">Add Appointment</button>
      </form>

      <ul>
        {appointments.map((a, idx) => (
          <li key={idx}>
            {a.name} - {a.phone} - {a.date} {a.time}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;