// SkyWatch – Real-Time Weather Viewer
// Uses OpenWeatherMap Current Weather Data API
// SkyWatch – Real-Time Weather Viewer
// Uses OpenWeatherMap Current Weather Data API

(function () {
  const API_STORAGE_KEY = "skywatch_owm_api_key";

  const qs = (sel, parent = document) => parent.querySelector(sel);
  const qsa = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  const cityInput = qs("#cityInput");
  const searchBtn = qs("#searchBtn");
  const weatherContainer = qs("#weatherContainer");
  const message = qs("#message");
  const placeholder = qs("#placeholder");

  const apiKeyModal = qs("#apiKeyModal");
  const apiKeyInput = qs("#apiKeyInput");
  const saveApiKey = qs("#saveApiKey");
  const clearApiKey = qs("#clearApiKey");
  const closeApiModal = qs("#closeApiModal");

  // === DARK MODE TOGGLE ELEMENTS ===
  const themeToggle = qs("#themeToggle");
  const themeIcon = qs("#themeIcon");
  const themeText = qs("#themeText");

  // --- Utility functions ---
  function getApiKey() {
    return localStorage.getItem(API_STORAGE_KEY) || "";
  }

  function setApiKey(key) {
    if (key) localStorage.setItem(API_STORAGE_KEY, key.trim());
  }

  function clearKey() {
    localStorage.removeItem(API_STORAGE_KEY);
  }

  function openModal() {
    apiKeyInput.value = getApiKey();
    apiKeyModal.classList.remove("hidden");
  }

  function closeModal() {
    apiKeyModal.classList.add("hidden");
  }

  function showMessage(type, text) {
    const color =
      type === "error"
        ? "bg-red-50/80 dark:bg-red-500/10 border-red-300/60 dark:border-red-500/30 text-red-700 dark:text-red-300"
        : type === "info"
        ? "bg-blue-50/80 dark:bg-blue-500/10 border-blue-300/60 dark:border-blue-500/30 text-blue-700 dark:text-blue-300"
        : "bg-green-50/80 dark:bg-green-500/10 border-green-300/60 dark:border-green-500/30 text-green-700 dark:text-green-300";
    message.className = `mt-2 rounded-2xl p-3 border ${color}`;
    message.textContent = text;
    message.classList.remove("hidden");
  }

  function hideMessage() {
    message.classList.add("hidden");
  }

  function formatTime(ts, tzOffsetSeconds) {
    try {
      const date = new Date((ts + tzOffsetSeconds) * 1000);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (_) {
      return "--:--";
    }
  }

  function createSkeleton() {
    const wrap = document.createElement("div");
    wrap.className =
      "rounded-3xl p-6 sm:p-8 bg-white/70 dark:bg-white/5 backdrop-blur border border-white/40 dark:border-white/10 shadow-glass";
    wrap.innerHTML = `
      <div class="animate-pulse space-y-4">
        <div class="h-6 w-40 bg-slate-200/70 dark:bg-white/10 rounded"></div>
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-slate-200/70 dark:bg-white/10"></div>
          <div class="space-y-3 flex-1">
            <div class="h-5 w-24 bg-slate-200/70 dark:bg-white/10 rounded"></div>
            <div class="h-4 w-48 bg-slate-200/70 dark:bg-white/10 rounded"></div>
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          ${Array.from({ length: 4 })
            .map(
              () =>
                '<div class="h-14 rounded-xl bg-slate-200/70 dark:bg-white/10"></div>'
            )
            .join("")}
        </div>
      </div>
    `;
    return wrap;
  }

  function renderWeatherCard(data) {
    const {
      name,
      sys: { country, sunrise, sunset } = { country: "", sunrise: 0, sunset: 0 },
      weather = [],
      main: { temp, feels_like, humidity } = {
        temp: 0,
        feels_like: 0,
        humidity: 0,
      },
      wind: { speed } = { speed: 0 },
      timezone = 0,
    } = data;

    const description = weather[0]?.description || "Weather";
    const icon = weather[0]?.icon || "01d";
    const iconUrl = `https://openweathermap.org/img/wn/${icon}@4x.png`;

    const card = document.createElement("article");
    card.className =
      "rounded-3xl p-6 sm:p-8 bg-white/80 dark:bg-white/5 backdrop-blur border border-white/40 dark:border-white/10 shadow-glass overflow-hidden hover-float fade-in";
    card.innerHTML = `
      <div class="flex items-start justify-between gap-4">
        <div>
          <h2 class="text-xl sm:text-2xl font-bold">${name}, ${country}</h2>
          <p class="text-slate-500 dark:text-slate-400 capitalize">${description}</p>
        </div>
        <img alt="${description}" src="${iconUrl}" class="w-16 h-16 sm:w-20 sm:h-20 glow" />
      </div>
      <div class="mt-5 sm:mt-6 flex items-end gap-4">
        <div class="text-5xl sm:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-sky-500 to-indigo-600">${Math.round(
          temp
        )}°</div>
        <div class="text-slate-500 dark:text-slate-400">Feels like ${Math.round(
          feels_like
        )}°</div>
      </div>

      <div class="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div class="rounded-2xl p-4 bg-white/70 dark:bg-white/5 border border-white/40 dark:border-white/10">
          <div class="text-xs text-slate-500">Humidity</div>
          <div class="mt-1 text-lg font-semibold">${humidity}%</div>
        </div>
        <div class="rounded-2xl p-4 bg-white/70 dark:bg-white/5 border border-white/40 dark:border-white/10">
          <div class="text-xs text-slate-500">Wind</div>
          <div class="mt-1 text-lg font-semibold">${Number(speed).toFixed(
            1
          )} m/s</div>
        </div>
        <div class="rounded-2xl p-4 bg-white/70 dark:bg-white/5 border border-white/40 dark:border-white/10">
          <div class="text-xs text-slate-500">Sunrise</div>
          <div class="mt-1 text-lg font-semibold">${formatTime(
            sunrise,
            timezone
          )}</div>
        </div>
        <div class="rounded-2xl p-4 bg-white/70 dark:bg-white/5 border border-white/40 dark:border-white/10">
          <div class="text-xs text-slate-500">Sunset</div>
          <div class="mt-1 text-lg font-semibold">${formatTime(
            sunset,
            timezone
          )}</div>
        </div>
      </div>
    `;
    return card;
  }

  async function fetchWeather(city) {
    const key = getApiKey();
    if (!key) {
      showMessage(
        "error",
        "API key missing. Click 'API Key' to set your OpenWeatherMap key."
      );
      openModal();
      throw new Error("Missing API key");
    }
    const url = new URL("https://api.openweathermap.org/data/2.5/weather");
    url.searchParams.set("q", city);
    url.searchParams.set("appid", key);
    url.searchParams.set("units", "metric");

    const res = await fetch(url.toString());
    if (!res.ok) {
      let info = "";
      try {
        info = await res.text();
      } catch (_) {}
      const err = new Error(`Request failed: ${res.status}`);
      err.info = info;
      throw err;
    }
    return res.json();
  }

  async function handleSearch(cityRaw) {
    hideMessage();
    const city = (cityRaw ?? cityInput.value).trim();
    if (!city) {
      showMessage("info", "Type a city name to search weather.");
      return;
    }

    weatherContainer.innerHTML = "";
    weatherContainer.appendChild(createSkeleton());

    try {
      const data = await fetchWeather(city);
      weatherContainer.innerHTML = "";
      weatherContainer.appendChild(renderWeatherCard(data));
    } catch (error) {
      weatherContainer.innerHTML = "";
      let msg = "Something went wrong. Please try again.";
      if (String(error).includes("404"))
        msg = "City not found. Check the spelling and try again.";
      if (String(error).includes("401"))
        msg = "Invalid API key. Open the API Key dialog and update it.";
      showMessage("error", msg);
      if (placeholder) weatherContainer.appendChild(placeholder.cloneNode(true));
    }
  }

  // === Event Listeners ===
  searchBtn.addEventListener("click", () => handleSearch());
  cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSearch();
  });

  qsa(".quick-city").forEach((el) => {
    el.addEventListener("click", () => {
      const city = el.getAttribute("data-city");
      cityInput.value = city;
      handleSearch(city);
    });
  });

  // === API Key Modal ===
  closeApiModal.addEventListener("click", closeModal);
  apiKeyModal.addEventListener("click", (e) => {
    if (e.target === apiKeyModal) closeModal();
  });

  saveApiKey.addEventListener("click", () => {
    const key = apiKeyInput.value.trim();
    if (!key) {
      showMessage("error", "API key cannot be empty.");
      return;
    }
    setApiKey(key);
    showMessage("success", "API key saved.");
    closeModal();
  });

  clearApiKey.addEventListener("click", () => {
    clearKey();
    apiKeyInput.value = "";
    showMessage("info", "API key cleared from this browser.");
  });

  // Note: API key modal opens automatically when missing key on search

  // === DARK MODE TOGGLE LOGIC ===
  if (themeToggle) {
    const setDark = () => {
      document.documentElement.classList.add("dark");
      localStorage.theme = "dark";
      themeText.textContent = "Dark Mode";
      themeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0112 21.75a9.75 9.75 0 010-19.5 9.718 9.718 0 019.752 6.748 7.5 7.5 0 000 6.004z"/>`;
      themeIcon.classList.add("rotate-[360deg]", "transition-transform", "duration-500");
      setTimeout(() => themeIcon.classList.remove("rotate-[360deg]"), 600);
    };

    const setLight = () => {
      document.documentElement.classList.remove("dark");
      localStorage.theme = "light";
      themeText.textContent = "Light Mode";
      themeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round"
        d="M12 3v1.5m6.364.136l-1.06 1.06M21 12h-1.5M18.364 18.364l-1.06-1.06M12 21v-1.5M6.636 18.364l1.06-1.06M3 12h1.5M6.636 5.636l1.06 1.06M12 8a4 4 0 100 8 4 4 0 000-8z"/>`;
      themeIcon.classList.add("rotate-[360deg]", "transition-transform", "duration-500");
      setTimeout(() => themeIcon.classList.remove("rotate-[360deg]"), 600);
    };

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (localStorage.theme === "dark" || (!("theme" in localStorage) && prefersDark)) {
      setDark();
    } else {
      setLight();
    }

    themeToggle.addEventListener("click", () => {
      if (document.documentElement.classList.contains("dark")) {
        setLight();
      } else {
        setDark();
      }
    });
  }
})();
 
