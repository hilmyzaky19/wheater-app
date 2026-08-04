import { API_KEY } from "./config.js";
import type { WeatherData } from "./types.js";

const cityInput = document.getElementById("cityInput") as HTMLInputElement;
const searchBtn = document.getElementById("searchBtn") as HTMLButtonElement;
const locationBtn = document.getElementById("locationBtn") as HTMLButtonElement;
const cityElement = document.getElementById("city") as HTMLHeadingElement;
const temperatureElement = document.getElementById("temp") as HTMLHeadingElement;
const descriptionElement = document.getElementById("description") as HTMLParagraphElement;
const humidityElement = document.getElementById("humidity") as HTMLSpanElement;
const windElement = document.getElementById("wind") as HTMLSpanElement;

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();

  if (!city) {
    showMessage("Masukkan nama kota terlebih dahulu.");
    return;
  }

  void getWeatherByCity(city);
});

cityInput.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key === "Enter") searchBtn.click();
});

locationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showMessage("Browser kamu tidak mendukung lokasi.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position: GeolocationPosition) => {
      void getWeatherByLocation(position.coords.latitude, position.coords.longitude);
    },
    () => showMessage("Lokasi tidak dapat diakses. Izinkan akses lokasi lalu coba lagi."),
  );
});

async function getWeatherByCity(city: string): Promise<void> {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=id`;
  await requestWeather(url);
}

async function getWeatherByLocation(latitude: number, longitude: number): Promise<void> {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=id`;
  await requestWeather(url);
}

async function requestWeather(url: string): Promise<void> {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Kota tidak ditemukan atau terjadi kesalahan pada API.");
    }

    const data = (await response.json()) as WeatherData;
    showWeather(data);
  } catch (error: unknown) {
    showMessage(error instanceof Error ? error.message : "Gagal mengambil data cuaca.");
  }
}

function showWeather(data: WeatherData): void {
  const currentWeather = data.weather[0];

  if (!currentWeather) {
    showMessage("Data cuaca tidak lengkap.");
    return;
  }

  cityElement.textContent = data.name;
  temperatureElement.innerHTML = `<i class="fa-solid fa-temperature-three-quarters"></i> ${Math.round(data.main.temp)}°C`;
  descriptionElement.innerHTML = `<i class="fa-solid fa-cloud"></i> ${currentWeather.description}`;
  humidityElement.textContent = `${data.main.humidity}%`;
  windElement.textContent = `${data.wind.speed} m/s`;

  changeBackground(currentWeather.main, data.main.temp);
}

function showMessage(message: string): void {
  cityElement.textContent = message;
  temperatureElement.textContent = "-";
  descriptionElement.textContent = "-";
  humidityElement.textContent = "-";
  windElement.textContent = "-";
}

function changeBackground(weather: string, temperature: number): void {
  let image = "gif/salju.gif";

  if (weather === "Rain" || weather === "Drizzle") image = "gif/hujan.gif";
  else if (weather === "Thunderstorm") image = "gif/badai.gif";
  else if (weather === "Snow") image = "gif/salju.gif";
  else if (temperature >= 32) image = "gif/panas.gif";
  else if (temperature >= 25) image = "gif/cerah.gif";
  else if (temperature >= 18) image = "gif/awan.gif";

  document.body.style.backgroundImage = `url('${image}')`;
  document.body.style.backgroundSize = "cover";
  document.body.style.backgroundPosition = "center";
  document.body.style.backgroundRepeat = "no-repeat";
}
