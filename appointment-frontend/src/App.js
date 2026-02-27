import React, { useEffect, useState } from "react";
import "./App.css";
import Calendar from "./components/Calendar";

function App() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", date: "", time: "" });

  const API_URL = "http://127.0.0.1:8000/appointments";

  // Fetch all appointments from backend
  const fetchAppointments = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setAppointments(data);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Form input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Create new appointment
  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", phone: "", date: "", time: "" });
    fetchAppointments();
  };

  // Delete appointment
  const handleDelete = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    fetchAppointments();
  };

  // Update appointment (demo: change time)
  const handleUpdate = async (id) => {
    const appointment = appointments.find(a => a.id === id);
    if (!appointment) return;
    const updated = { ...appointment, time: "12:00" };
    await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    fetchAppointments();
  };

  return (
    <div className="container">
      <h1>Appointments</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="phone"
          placeholder="Phone"
          value={form.phone}
          onChange={handleChange}
          required
        />
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
        />
        <input
          type="time"
          name="time"
          value={form.time}
          onChange={handleChange}
          required
        />
        <button type="submit">Add Appointment</button>
      </form>

      <ul>
        {appointments.map((a) => (
          <li key={a.id}>
            <div>
              {a.name} | {a.phone} | {a.date} | {a.time}
            </div>
            <div className="buttons">
              <button className="delete-btn" onClick={() => handleDelete(a.id)}>Delete</button>
              <button className="update-btn" onClick={() => handleUpdate(a.id)}>Update Time</button>
            </div>
          </li>
        ))}
      </ul>
       <section className="calendar-section">
      <h2>Calendar Component</h2>
      <Calendar />
    </section>
    </div>
   
  );

}

export default App;