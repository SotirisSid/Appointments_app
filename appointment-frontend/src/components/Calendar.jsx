import React, { useState } from "react";
import "./Calendar.css";

export default function Calendar() {
  const [selectedYear, setSelectedYear] = useState(2026);
  const [selectedMonth, setSelectedMonth] = useState(0); // 0-based
  const [selectedDay, setSelectedDay] = useState(null);

  const currentDate = new Date();
  const today = {
    year: currentDate.getFullYear(),
    month: currentDate.getMonth(),
    day: currentDate.getDate(),
  };

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Dummy appointments data (month 0-based)
  const [appointmentsData, setAppointmentsData] = useState({
  "2026-0-1": [
    { id: 1, name: "Meeting with Alice", color: "#007bff" },
    { id: 2, name: "Doctor Appointment", color: "#28a745" }
  ],
  "2026-0-3": [{ id: 3, name: "Lunch with Bob", color: "#ffc107" }],
  "2026-0-5": [
    { id: 4, name: "Gym", color: "#dc3545" },
    { id: 5, name: "Call with client", color: "#6f42c1" }
  ]
});

  // Compute days in month
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Navigate months
  const goPrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
    setSelectedDay(null);
  };

  const goNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
    setSelectedDay(null);
  };
  const [newApptName, setNewApptName] = useState("");

const handleAppointmentChange = (id, newName) => {
  const dayKey = `${selectedYear}-${selectedMonth}-${selectedDay}`;
  setAppointmentsData((prev) => ({
    ...prev,
    [dayKey]: prev[dayKey].map((appt) =>
      appt.id === id ? { ...appt, name: newName } : appt
    ),
  }));
};

const handleDeleteAppointment = (id) => {
  const dayKey = `${selectedYear}-${selectedMonth}-${selectedDay}`;
  setAppointmentsData((prev) => ({
    ...prev,
    [dayKey]: prev[dayKey].filter((appt) => appt.id !== id),
  }));
};

const handleAddAppointment = () => {
  if (!newApptName.trim()) return;

  const dayKey = `${selectedYear}-${selectedMonth}-${selectedDay}`;
  const newAppt = {
    id: Date.now(),
    name: newApptName,
    color: "#007bff" // optional: add color picker later
  };

  setAppointmentsData((prev) => ({
    ...prev,
    [dayKey]: [...(prev[dayKey] || []), newAppt],
  }));
  setNewApptName("");
};

  return (
    <div className="calendar-container">
      {/* Left side: Calendar */}
      <div className="calendar-left">
        <div className="month-navigation">
          <button onClick={goPrevMonth}>{"<"}</button>
          <h3>{months[selectedMonth]} {selectedYear}</h3>
          <button onClick={goNextMonth}>{">"}</button>
        </div>

        {/* Days grid */}
        <div className="days-grid">
          {/* Weekday headers as first row */}
          {weekdays.map((day) => (
            <div key={`weekday-${day}`} className="weekday">{day}</div>
          ))}

          {/* Empty slots before first day */}
          {Array.from({ length: new Date(selectedYear, selectedMonth, 1).getDay() }, (_, i) => (
            <div key={`empty-${i}`} className="day empty"></div>
          ))}

          {/* Actual days */}
          {days.map((day) => {
            const dayKey = `${selectedYear}-${selectedMonth}-${day}`; // month 0-based
            const dayAppointments = appointmentsData[dayKey] || [];
            const isToday =
              day === today.day &&
              selectedMonth === today.month &&
              selectedYear === today.year;

            return (
              <div
                key={day}
                className={`day ${day === selectedDay ? "selected" : ""} ${isToday ? "today" : ""}`}
                onClick={() => setSelectedDay(day)}
              >
                <span>{day}</span>
                <div className="dots">
                  {dayAppointments.map((appt) => (
                    <span
                      key={appt.id}
                      className="dot"
                      style={{ backgroundColor: appt.color }}
                    ></span>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Trailing empty slots */}
          {(() => {
            const totalCells =
              days.length + new Date(selectedYear, selectedMonth, 1).getDay();
            const trailingSlots = (7 - (totalCells % 7)) % 7;
            return Array.from({ length: trailingSlots }, (_, i) => (
              <div key={`trailing-${i}`} className="day empty"></div>
            ));
          })()}
        </div>
      </div>

      {/* Right side: Sidebar */}
      <div className={`calendar-sidebar ${selectedDay ? "active" : "inactive"}`}>
  {selectedDay ? (
    <>
      <h3>
        Appointments for {months[selectedMonth]} {selectedDay}, {selectedYear}
      </h3>

      {/* Show "No appointments" if empty */}
      {appointmentsData[`${selectedYear}-${selectedMonth}-${selectedDay}`]?.length === 0 && (
        <p>No appointments.</p>
      )}

      {/* Editable appointments */}
      {appointmentsData[`${selectedYear}-${selectedMonth}-${selectedDay}`]?.map((appt) => (
        <div key={appt.id} className="appointment">
          <input
            type="text"
            value={appt.name}
            onChange={(e) => handleAppointmentChange(appt.id, e.target.value)}
          />
          <button onClick={() => handleDeleteAppointment(appt.id)}>Delete</button>
        </div>
      ))}

      {/* Add new appointment */}
      <div className="add-appointment">
        <input
          type="text"
          placeholder="New Appointment"
          value={newApptName}
          onChange={(e) => setNewApptName(e.target.value)}
        />
        <button onClick={handleAddAppointment}>Add</button>
      </div>
    </>
  ) : (
    <p>Select a day to see appointments</p>
  )}
</div>
    </div>
  );
}