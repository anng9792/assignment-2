import './style.css'

const calendar = document.getElementById('calendar');
const monthYear = document.getElementById('monthYear');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');

const weatherEmojis = {
  "Sunny": "☀️",
  "Clear": "🌙",
  "Partly Cloudy": "⛅",
  "Cloudy": "☁️",
  "Overcast": "☁️",
  "Mist": "🌫️",
  "Patchy rain possible": "🌦️",
  "Rain": "🌧️",
  "Snow": "❄️",
  "Thunderstorm": "⛈️"
};


let today = new Date();
const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

// limit to 3 months
const maxDate = new Date(startOfToday);
maxDate.setMonth(startOfToday.getMonth() + 3);

function ensureTimeSection() {
  let section = document.getElementById('timeSection');
  if (!section) {
    section = document.createElement('div');
    section.id = 'timeSection';
    section.className = 'times';
    section.style.display = 'none';
    section.innerHTML = `
      <h3 id="selectedDate">Available Times</h3>
      <ul id="timeSlots"></ul>
    `;

    calendar.parentElement.appendChild(section);
  }
  const selectedDateHeading = section.querySelector('#selectedDate');
  const timeSlots = section.querySelector('#timeSlots');
  return { section, selectedDateHeading, timeSlots };
}

function showTimesFor(date) {
  const { section, selectedDateHeading, timeSlots } = ensureTimeSection();
  selectedDateHeading.textContent = `Available Times`;

  // reset forecast when picking a new date
  const forecastEl = document.getElementById("forecastResult");
  if (forecastEl) {
    forecastEl.textContent = "📅 Select a time to see forecast";
  }

  // clear old slots
  timeSlots.innerHTML = '⏳ Loading available times...';

  setTimeout(() => {
    timeSlots.innerHTML = '';
    const slots = [
      "7:00 AM","8:00 AM","9:00 AM","10:00 AM","11:00 AM","12:00 PM",
      "1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM","6:00 PM",
      "7:00 PM","8:00 PM"
    ];

    slots.forEach(slot => {
      const li = document.createElement('li');
      li.textContent = slot;
      li.onclick = () => {
        timeSlots.querySelectorAll('li').forEach(x => x.classList.remove('selected'));
        li.classList.add('selected');

        // show loading when fetching forecast
        if (forecastEl) {
          forecastEl.textContent = "⏳ Loading forecast...";
        }

        fetchForecast(date, slot);
      };
      timeSlots.appendChild(li);
    });
  }, 300);

  section.style.display = 'block';
}



async function fetchForecast(date, timeLabel) {
  const forecastEl = document.getElementById("forecastResult");
  if (forecastEl) {
    forecastEl.textContent = "⏳ Loading forecast...";
  }

  const lat = 39.7392;
  const lon = -104.9903;
  const dateKey = date.toISOString().split("T")[0];

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,weathercode&timezone=America/Denver&start_date=${dateKey}&end_date=${dateKey}&temperature_unit=fahrenheit`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (!data.hourly) {
      forecastEl.textContent = "⚠️ No forecast data available.";
      return;
    }

    function to24Hour(timeLabel) {
      const [time, modifier] = timeLabel.split(" ");
      let [hours, minutes] = time.split(":").map(Number);
      if (modifier === "PM" && hours < 12) hours += 12;
      if (modifier === "AM" && hours === 12) hours = 0;
      return hours.toString().padStart(2,"0") + ":" + minutes.toString().padStart(2,"0");
    }

    const slotHour = to24Hour(timeLabel); 
    const timeString = `${dateKey}T${slotHour}`;
    const hourIndex = data.hourly.time.findIndex(t => t.includes(timeString));

    let description = "Weather data";
    let temp = "?";

    if (hourIndex !== -1) {
      temp = data.hourly.temperature_2m[hourIndex];
      const code = data.hourly.weathercode[hourIndex];
      description = weatherCodeToText(code);
    }

    const emoji = weatherEmojis[description] || "🌡️";
    forecastEl.textContent = `${emoji} ${description} — about ${temp}°F on ${date.toDateString()} at ${timeLabel}`;
  } catch (err) {
    console.error(err);
    forecastEl.textContent = "❌ Error fetching forecast.";
  }
}


function weatherCodeToText(code) {
  const mapping = {
    0: "Sunny",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Cloudy",
    45: "Fog",
    48: "Fog",
    51: "Light Drizzle",
    61: "Rain",
    71: "Snow",
    80: "Rain Showers",
    95: "Thunderstorm"
  };
  return mapping[code] || "Unknown";
}


function renderCalendar(month, year) {
  calendar.innerHTML = '';

  const firstDay = new Date(year, month).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  monthYear.textContent = new Date(year, month).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(d => {
    const hd = document.createElement('div');
    hd.textContent = d;
    hd.style.fontWeight = 'bold';
    calendar.appendChild(hd);
  });

  for (let i = 0; i < firstDay; i++) {
    calendar.appendChild(document.createElement('div'));
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const cell = document.createElement('div');
    cell.textContent = day;

    if (date < startOfToday || date > maxDate) {
      cell.classList.add('disabled');
    } else {
      cell.addEventListener('click', () => {
        calendar.querySelectorAll('div').forEach(el => el.classList.remove('selected'));
        cell.classList.add('selected');
        showTimesFor(date);
      });
    }

    calendar.appendChild(cell);
  }
}

  function clearTimeSection() {
  const section = document.getElementById('timeSection');
    const forecastEl = document.getElementById('forecastResult');

  if (section) {
    section.style.display = 'none';
    section.querySelector('#timeSlots').innerHTML = '';
  }

    if (forecastEl) {
    // reset forecast when switching months
    forecastEl.textContent = "📅 Select a date to see forecast";
  }

  }

prevMonthBtn.addEventListener('click', () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
    renderCalendar(currentMonth, currentYear);
  clearTimeSection();
});


nextMonthBtn.addEventListener('click', () => {
  const newDate = new Date(currentYear, currentMonth + 1, 1);
  if (newDate <= maxDate) {
    currentMonth++;
  renderCalendar(currentMonth, currentYear);
  clearTimeSection();  }
});

renderCalendar(currentMonth, currentYear);

const forecastEl = document.getElementById('forecastResult');
if (forecastEl) {
  forecastEl.textContent = "📅 Select a date to see forecast";
}