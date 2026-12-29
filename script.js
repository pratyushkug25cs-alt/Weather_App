const address = document.querySelector(`#location`);
const time = document.querySelector(`#time`);
const searchBtn = document.querySelector(`#Search`);
const inputBox = document.querySelector(`#city-input`);
const searchWrapper = document.querySelector(`#search-wrapper`);
const suggestionBox = document.querySelector(`#suggestions`);
const topBar = document.querySelector(`#top-bar`);
const dashboardGrid = document.querySelector(`#dashboard-grid`);
const statusToast = document.querySelector(`#status-toast`);

const tempSpan = document.querySelector(`#temperature`);
const condSpan = document.querySelector(`.condition`);
const extraDetailsSpan = document.querySelector(`#extraDetails`);
const High_LowDiv = document.querySelector(`#High-low`);
const MonthArray = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DayArray = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const HourDataArr = document.querySelectorAll(`.data`);
const DayDataArr = document.querySelectorAll(`.day-data`);
const FeelsLike = document.querySelector(`#feels-temp`);
const FeelsSub = document.querySelector(`#feels-sub`);
const Humidity = document.querySelector(`#humidity-val`);
const DewPoint = document.querySelector(`#dew-point`);
const WindSpeed = document.querySelector(`#wind-speed`);
const WindDir = document.querySelector(`#wind-dir`);
const CompassArrow = document.querySelector(`.compass-arrow`);
const UVValue = document.querySelector(`#uv-val`);
const UVDot = document.querySelector(`#uvDot`);
const UVRange = document.querySelector(`#uvRange`);
const AQIval = document.querySelector(`#aqi-val`);
const AQIbadge = document.querySelector(`.aqi-badge`);
const AQIfill = document.querySelector(`.aqi-fill`);
const AQIComment = document.querySelector(`#aqi-comment`);
const SunDot = document.querySelector(`#sun-dot`);
const SunriseTime = document.querySelector(`#sunrise-time`);
const SunsetTime = document.querySelector(`#sunset-time`);

const noSearchNode = document.createElement(`li`);
noSearchNode.classList.add(`no-results`);
noSearchNode.textContent = `No search results...`;

let timer = null;
let searchDebounce = null;
let toastTimer = null;
let transitionTimer = null;
let cityArr = [];
let hasRenderedOnce = false;

window.addEventListener('DOMContentLoaded', () => {
    const lastCity = getCity();
    if (lastCity !== null) {
        updateData(lastCity);
    } else {
        defaultData();
    }
});

function showToast(message) {
    if (!statusToast) return;
    statusToast.textContent = message;
    statusToast.classList.remove(`hidden`);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        statusToast.classList.add(`hidden`);
    }, 3800);
}

function runWithTransition(applyChanges) {
    if (!hasRenderedOnce || !dashboardGrid || !topBar) {
        applyChanges();
        hasRenderedOnce = true;
        return;
    }

    clearTimeout(transitionTimer);
    dashboardGrid.classList.add(`is-updating`);
    topBar.classList.add(`is-updating`);

    transitionTimer = setTimeout(() => {
        applyChanges();
        requestAnimationFrame(() => {
            dashboardGrid.classList.remove(`is-updating`);
            topBar.classList.remove(`is-updating`);
        });
    }, 150);
}

function decodeWeatherCode(code) {
    switch (Number(code)) {
        case 0:
            return { label: 'Clear Sky', detail: 'with clear skies', iconKey: 'clear' };
        case 1:
            return { label: 'Mainly Clear', detail: 'with mostly clear skies', iconKey: 'clear' };
        case 2:
            return { label: 'Partly Cloudy', detail: 'with scattered clouds', iconKey: 'partly Cloudy' };
        case 3:
            return { label: 'Overcast', detail: 'with overcast clouds', iconKey: 'cloudy' };
        case 45:
            return { label: 'Foggy', detail: 'with reduced visibility', iconKey: 'fog' };
        case 48:
            return { label: 'Rime Fog', detail: 'with depositing rime fog', iconKey: 'fog' };
        case 51:
            return { label: 'Light Drizzle', detail: 'with light drizzle', iconKey: 'rainy' };
        case 53:
            return { label: 'Drizzle', detail: 'with moderate drizzle', iconKey: 'rainy' };
        case 55:
            return { label: 'Dense Drizzle', detail: 'with dense drizzle', iconKey: 'rainy' };
        case 56:
        case 57:
            return { label: 'Freezing Drizzle', detail: 'with icy drizzle', iconKey: 'rainy' };
        case 61:
            return { label: 'Light Rain', detail: 'with light rainfall', iconKey: 'rainy' };
        case 63:
            return { label: 'Moderate Rain', detail: 'with steady rainfall', iconKey: 'rainy' };
        case 65:
            return { label: 'Heavy Rain', detail: 'with heavy downpours', iconKey: 'heavy rain' };
        case 66:
        case 67:
            return { label: 'Freezing Rain', detail: 'with icy rainfall', iconKey: 'heavy rain' };
        case 71:
            return { label: 'Light Snow', detail: 'with light snowfall', iconKey: 'snow' };
        case 73:
            return { label: 'Moderate Snow', detail: 'with steady snowfall', iconKey: 'snow' };
        case 75:
            return { label: 'Heavy Snow', detail: 'with heavy snowfall', iconKey: 'snow' };
        case 77:
            return { label: 'Snow Grains', detail: 'with light snow grains', iconKey: 'snow' };
        case 80:
        case 81:
            return { label: 'Rain Showers', detail: 'with passing showers', iconKey: 'rainy' };
        case 82:
            return { label: 'Violent Showers', detail: 'with heavy rain showers', iconKey: 'heavy rain' };
        case 85:
        case 86:
            return { label: 'Snow Showers', detail: 'with snow flurries', iconKey: 'snow' };
        case 95:
            return { label: 'Thunderstorm', detail: 'with lightning and thunder', iconKey: 'thunderstorm' };
        case 96:
        case 99:
            return { label: 'Severe Storm', detail: 'with thunder and hail', iconKey: 'thunderstorm' };
        default:
            return { label: 'Cloudy', detail: 'with variable skies', iconKey: 'cloudy' };
    }
}

function setHourEmoji(span, hour, condition) {
    span.style.color = '';
    const isNight = hour <= 5 || hour >= 20;
    const isTwilight = hour === 6 || (hour >= 17 && hour <= 19);

    if (condition === 'clear') {
        span.textContent = isNight ? '🌙' : isTwilight ? '🌅' : '☀️';
    } else if (condition === 'partly Cloudy') {
        span.textContent = isNight ? '🌙' : isTwilight ? '🌥️' : '🌤️';
    } else if (condition === 'cloudy') {
        span.textContent = '☁️';
    } else if (condition === 'fog') {
        span.textContent = '🌫️';
    } else if (condition === 'rainy') {
        span.textContent = '🌧️';
    } else if (condition === 'heavy rain') {
        span.textContent = '⛈️';
    } else if (condition === 'snow') {
        span.textContent = '❄️';
    } else if (condition === 'thunderstorm') {
        span.textContent = '⛈️';
    } else {
        span.textContent = '☁️';
    }
}

function setDayEmoji(span, condition) {
    if (condition === 'clear') {
        span.textContent = '☀️';
    } else if (condition === 'partly Cloudy') {
        span.textContent = '🌤️';
    } else if (condition === 'cloudy') {
        span.textContent = '☁️';
    } else if (condition === 'fog') {
        span.textContent = '🌫️';
    } else if (condition === 'rainy') {
        span.textContent = '🌧️';
    } else if (condition === 'heavy rain' || condition === 'thunderstorm') {
        span.textContent = '⛈️';
    } else if (condition === 'snow') {
        span.textContent = '❄️';
    } else {
        span.textContent = '☁️';
    }
}

function directionToDegrees(direction) {
    if (typeof direction === 'number' && !Number.isNaN(direction)) {
        return ((direction % 360) + 360) % 360;
    }
    switch (String(direction).toLowerCase()) {
        case 'north':
        case 'n':
            return 0;
        case 'northeast':
        case 'ne':
            return 45;
        case 'east':
        case 'e':
            return 90;
        case 'southeast':
        case 'se':
            return 135;
        case 'south':
        case 's':
            return 180;
        case 'southwest':
        case 'sw':
            return 225;
        case 'west':
        case 'w':
            return 270;
        case 'northwest':
        case 'nw':
            return 315;
        default:
            return 0;
    }
}

function setWindDir(direction) {
    if (typeof direction === 'number' && !Number.isNaN(direction)) {
        const sectors = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const normalized = ((direction % 360) + 360) % 360;
        return sectors[Math.round(normalized / 45) % 8];
    }
    switch (String(direction).toLowerCase()) {
        case 'northeast': return 'NE';
        case 'northwest': return 'NW';
        case 'north': return 'N';
        case 'west': return 'W';
        case 'southwest': return 'SW';
        case 'southeast': return 'SE';
        case 'east': return 'E';
        case 'south': return 'S';
        default: return 'N';
    }
}

function setWindCompass(direction) {
    const deg = directionToDegrees(direction);
    // The '➤' glyph points right (90deg East) by default, so subtract 90deg to align 0deg with North.
    CompassArrow.style.transform = `rotate(${deg - 90}deg)`;
}

function calculateDewPoint(tempC, humidity) {
    const a = 17.625;
    const b = 243.04;
    const rh = Math.max(1, Math.min(100, humidity));
    const gamma = Math.log(rh / 100) + (a * tempC) / (b + tempC);
    return Math.round((b * gamma) / (a - gamma));
}

function formatHourLabel(hour) {
    if (hour === 0) return '12AM';
    if (hour < 12) return `${hour}AM`;
    if (hour === 12) return '12PM';
    return `${hour - 12}PM`;
}

function formatClockTime(isoString) {
    if (!isoString || typeof isoString !== 'string') return '--:--';
    const timePart = isoString.includes('T') ? isoString.split('T')[1] : isoString;
    const [hourRaw, minuteRaw] = timePart.split(':');
    const hour = parseInt(hourRaw, 10);
    const minute = parseInt(minuteRaw, 10);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return '--:--';

    const suffix = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    const paddedMin = minute < 10 ? `0${minute}` : `${minute}`;
    return `${displayHour}:${paddedMin} ${suffix}`;
}

function isoToMinutes(isoString) {
    if (!isoString || typeof isoString !== 'string') return null;
    const timePart = isoString.includes('T') ? isoString.split('T')[1] : isoString;
    const [hourRaw, minuteRaw] = timePart.split(':');
    const hour = parseInt(hourRaw, 10);
    const minute = parseInt(minuteRaw, 10);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return null;
    return hour * 60 + minute;
}

function updateSunArc(currentIso, sunriseIso, sunsetIso) {
    if (!SunDot) return;
    const nowMin = isoToMinutes(currentIso);
    const riseMin = isoToMinutes(sunriseIso);
    const setMin = isoToMinutes(sunsetIso);

    if (nowMin === null || riseMin === null || setMin === null || setMin <= riseMin) {
        SunDot.setAttribute('cx', '100');
        SunDot.setAttribute('cy', '35');
        return;
    }

    const rawProgress = (nowMin - riseMin) / (setMin - riseMin);
    const isDaytime = rawProgress >= 0 && rawProgress <= 1;
    const t = Math.max(0, Math.min(1, rawProgress));

    // Quadratic Bezier points matching SVG path "M 20 65 Q 100 5 180 65"
    const inv = 1 - t;
    const cx = inv * inv * 20 + 2 * inv * t * 100 + t * t * 180;
    const cy = inv * inv * 65 + 2 * inv * t * 5 + t * t * 65;

    SunDot.setAttribute('cx', cx.toFixed(1));
    SunDot.setAttribute('cy', cy.toFixed(1));
    SunDot.setAttribute('fill', isDaytime ? '#fde047' : '#94a3b8');
    SunDot.style.opacity = isDaytime ? '1' : '0.45';
}

function setUVRangeText(uv) {
    if (uv < 3) return 'Low';
    if (uv < 6) return 'Moderate';
    if (uv < 8) return 'High';
    if (uv < 11) return 'Very High';
    return 'Extreme';
}

function setUVColor(uv) {
    if (uv < 3) return '#86efac';
    if (uv < 6) return '#fde047';
    if (uv < 8) return '#fdba74';
    if (uv < 11) return '#fca5a5';
    return '#d8b4fe';
}

function setUVDotPercent(uv) {
    const clamped = Math.min(Math.max(Number(uv) || 0, 0), 11);
    const percent = (clamped / 11) * 100;
    return `${percent.toFixed(1)}%`;
}

function getAqiTier(aqi) {
    const value = Number(aqi) || 0;
    if (value <= 50) {
        return {
            badge: '● Good',
            bg: 'rgba(74, 222, 128, 0.18)',
            color: '#86efac',
            fill: '#4ade80',
            comment: 'Air quality is satisfactory for outdoors'
        };
    }
    if (value <= 100) {
        return {
            badge: '● Moderate',
            bg: 'rgba(250, 204, 21, 0.18)',
            color: '#fde047',
            fill: '#facc15',
            comment: 'Acceptable air quality; sensitive individuals should pace outdoor exertion'
        };
    }
    if (value <= 150) {
        return {
            badge: '● Sensitive',
            bg: 'rgba(251, 146, 60, 0.2)',
            color: '#fdba74',
            fill: '#f97316',
            comment: 'Sensitive groups may experience health effects outdoors'
        };
    }
    if (value <= 200) {
        return {
            badge: '● Unhealthy',
            bg: 'rgba(248, 113, 113, 0.2)',
            color: '#fca5a5',
            fill: '#ef4444',
            comment: 'Everyone may begin to experience health effects; limit prolonged exertion'
        };
    }
    if (value <= 300) {
        return {
            badge: '● Very Unhealthy',
            bg: 'rgba(192, 132, 252, 0.2)',
            color: '#d8b4fe',
            fill: '#a855f7',
            comment: 'Health alert: avoid prolonged or heavy outdoor activity'
        };
    }
    return {
        badge: '● Hazardous',
        bg: 'rgba(244, 63, 94, 0.24)',
        color: '#fda4af',
        fill: '#e11d48',
        comment: 'Health warning of emergency conditions; stay indoors'
    };
}

function setAqiBadge(aqi) {
    return getAqiTier(aqi).badge;
}

function setAqiBackground(aqi) {
    return getAqiTier(aqi).bg;
}

function setAqiColor(aqi) {
    return getAqiTier(aqi).color;
}

function setAqiFillColor(aqi) {
    return getAqiTier(aqi).fill;
}

function setAqiFillLength(aqi) {
    const val = Math.max(0, Number(aqi) || 0);
    let percent;
    if (val <= 50) {
        percent = (val / 50) * 20;
    } else if (val <= 100) {
        percent = 20 + ((val - 50) / 50) * 20;
    } else if (val <= 150) {
        percent = 40 + ((val - 100) / 50) * 20;
    } else if (val <= 200) {
        percent = 60 + ((val - 150) / 50) * 20;
    } else if (val <= 300) {
        percent = 80 + ((val - 200) / 100) * 15;
    } else {
        percent = 95 + (Math.min(val - 300, 200) / 200) * 5;
    }
    return `${Math.max(4, Math.min(100, percent)).toFixed(1)}%`;
}

function setAqiComment(aqi) {
    return getAqiTier(aqi).comment;
}

function updateWeather(data) {
    const current = data.current;
    const hourly = data.hourly;
    const daily = data.daily;

    const currentTemp = Math.round(current.temperature_2m);
    const feelsTemp = Math.round(current.apparent_temperature);
    const humidityVal = Math.round(current.relative_humidity_2m);
    const dewPointVal = current.dew_point_2m !== undefined && current.dew_point_2m !== null
        ? Math.round(current.dew_point_2m)
        : calculateDewPoint(current.temperature_2m, humidityVal);
    const windSpeedVal = Math.round(current.wind_speed_10m);
    const windDeg = current.wind_direction_10m;
    const conditionInfo = decodeWeatherCode(current.weather_code);

    tempSpan.textContent = `${currentTemp}°`;
    condSpan.textContent = conditionInfo.label;
    extraDetailsSpan.textContent = conditionInfo.detail;

    const highToday = Math.round(daily.temperature_2m_max[0]);
    const lowToday = Math.round(daily.temperature_2m_min[0]);
    const highSpan = document.createElement(`span`);
    const lowSpan = document.createElement(`span`);
    highSpan.textContent = `H: ${highToday}°`;
    lowSpan.textContent = `L: ${lowToday}°`;
    High_LowDiv.replaceChildren(highSpan, lowSpan);

    // Update date display using the location's current timestamp if available
    if (current.time) {
        const localDate = new Date(current.time);
        if (!Number.isNaN(localDate.getTime())) {
            const dayNum = localDate.getDate();
            time.textContent = `${DayArray[localDate.getDay()]}, ${MonthArray[localDate.getMonth()]} ${dayNum < 10 ? `0${dayNum}` : dayNum}`;
        }
    }

    // Hourly Forecast (next 8 hours starting from the current local hour)
    const currentHourIso = current.time ? `${current.time.slice(0, 13)}:00` : '';
    let startIdx = hourly.time.indexOf(currentHourIso);
    if (startIdx === -1) startIdx = 0;

    HourDataArr.forEach((div, offset) => {
        const idx = Math.min(startIdx + offset, hourly.time.length - 1);
        const hourIso = hourly.time[idx];
        const hourNum = parseInt(hourIso.slice(11, 13), 10);
        const hourCond = decodeWeatherCode(hourly.weather_code[idx]);

        div.children[0].textContent = offset === 0 ? 'Now' : formatHourLabel(hourNum);
        setHourEmoji(div.children[1], hourNum, hourCond.iconKey);
        div.children[2].textContent = `${Math.round(hourly.temperature_2m[idx])}°`;
    });

    // 7-Day Forecast
    DayDataArr.forEach((div, idx) => {
        if (idx >= daily.time.length) return;
        const dayDate = new Date(`${daily.time[idx]}T00:00:00`);
        const dayCond = decodeWeatherCode(daily.weather_code[idx]);
        const dayLabel = idx === 0 ? 'Today' : DayArray[dayDate.getDay()].slice(0, 3);

        div.children[0].textContent = dayLabel;
        setDayEmoji(div.children[1], dayCond.iconKey);
        div.children[2].textContent = `${Math.round(daily.temperature_2m_max[idx])}°`;
        div.children[3].textContent = `${Math.round(daily.temperature_2m_min[idx])}°`;
    });

    // Metrics Cards
    FeelsLike.textContent = `${feelsTemp}°`;
    if (FeelsSub) {
        const diff = feelsTemp - currentTemp;
        if (diff >= 3) {
            FeelsSub.textContent = 'Feels warmer due to humidity';
        } else if (diff <= -3) {
            FeelsSub.textContent = 'Wind chill makes it feel cooler';
        } else {
            FeelsSub.textContent = 'Similar to actual temperature';
        }
    }

    Humidity.textContent = `${humidityVal}%`;
    DewPoint.textContent = `The dew point is ${dewPointVal}°`;

    WindSpeed.textContent = `${windSpeedVal} km/h`;
    WindDir.textContent = setWindDir(windDeg);
    setWindCompass(windDeg);

    // Sunrise & Sunset
    const sunriseIso = daily.sunrise?.[0];
    const sunsetIso = daily.sunset?.[0];
    if (SunriseTime) SunriseTime.textContent = formatClockTime(sunriseIso);
    if (SunsetTime) SunsetTime.textContent = formatClockTime(sunsetIso);
    updateSunArc(current.time, sunriseIso, sunsetIso);
}

function updateAQI(data, fallbackUv = 0) {
    const current = data?.current || {};
    const rawUv = current.uv_index ?? fallbackUv ?? 0;
    const uvVal = Math.round(rawUv * 10) / 10;
    const aqiVal = Math.round(current.us_aqi ?? current.european_aqi ?? 0);

    UVValue.textContent = uvVal;
    UVRange.textContent = setUVRangeText(uvVal);
    UVRange.style.color = setUVColor(uvVal);
    UVDot.style.left = setUVDotPercent(uvVal);

    AQIval.textContent = aqiVal;
    AQIbadge.textContent = setAqiBadge(aqiVal);
    AQIbadge.style.backgroundColor = setAqiBackground(aqiVal);
    AQIbadge.style.color = setAqiColor(aqiVal);
    AQIfill.style.backgroundColor = setAqiFillColor(aqiVal);
    AQIfill.style.width = setAqiFillLength(aqiVal);
    AQIComment.textContent = setAqiComment(aqiVal);
}

function buildDefaultDataset() {
    const now = new Date();
    const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
    const toLocalDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const todayStr = toLocalDateStr(now);
    const currentHour = now.getHours();
    const currentIso = `${todayStr}T${pad(currentHour)}:${pad(now.getMinutes())}`;

    const hourlyTime = [];
    const hourlyTemp = [];
    const hourlyCode = [];
    const baseTemps = [15, 14, 14, 13, 13, 13, 14, 15, 16, 17, 18, 19, 20, 21, 21, 20, 19, 18, 17, 16, 16, 15, 15, 14];
    const baseCodes = [1, 1, 2, 2, 2, 3, 2, 2, 1, 1, 0, 0, 1, 2, 2, 2, 3, 2, 1, 1, 0, 0, 1, 1];

    for (let dayOffset = 0; dayOffset < 2; dayOffset++) {
        const d = new Date(now);
        d.setDate(now.getDate() + dayOffset);
        const dateStr = toLocalDateStr(d);
        for (let h = 0; h < 24; h++) {
            hourlyTime.push(`${dateStr}T${pad(h)}:00`);
            hourlyTemp.push(baseTemps[h]);
            hourlyCode.push(baseCodes[h]);
        }
    }

    const dailyTime = [];
    const dailyMax = [21, 22, 19, 17, 18, 20, 22];
    const dailyMin = [13, 14, 12, 10, 11, 13, 14];
    const dailyCodes = [2, 1, 61, 63, 2, 0, 1];
    const dailyUvMax = [4.2, 5.1, 2.8, 2.1, 4.5, 6.0, 5.4];

    for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        dailyTime.push(toLocalDateStr(d));
    }

    const weatherData = {
        current: {
            time: currentIso,
            temperature_2m: baseTemps[currentHour],
            relative_humidity_2m: 64,
            apparent_temperature: baseTemps[currentHour] - 1,
            dew_point_2m: 11,
            weather_code: 2,
            wind_speed_10m: 14,
            wind_direction_10m: 315,
            is_day: currentHour >= 6 && currentHour < 18 ? 1 : 0
        },
        hourly: {
            time: hourlyTime,
            temperature_2m: hourlyTemp,
            weather_code: hourlyCode
        },
        daily: {
            time: dailyTime,
            weather_code: dailyCodes,
            temperature_2m_max: dailyMax,
            temperature_2m_min: dailyMin,
            sunrise: [`${todayStr}T06:42`],
            sunset: [`${todayStr}T17:18`],
            uv_index_max: dailyUvMax
        }
    };

    const aqiData = {
        current: {
            us_aqi: 42,
            european_aqi: 34,
            uv_index: currentHour >= 7 && currentHour <= 17 ? 3.5 : 0,
            pm2_5: 9.8,
            pm10: 18.2
        }
    };

    return { weatherData, aqiData };
}

function defaultData() {
    const { weatherData, aqiData } = buildDefaultDataset();
    runWithTransition(() => {
        updateLocationDate('New York', 'United States');
        updateWeather(weatherData);
        updateAQI(aqiData, weatherData.daily.uv_index_max[0]);
    });
}

async function changeData(lat, lon, cityLabel = 'selected city') {
    try {
        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,dew_point_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;
        const AQIURL = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,european_aqi,uv_index,pm2_5,pm10&timezone=auto`;

        const [weatherResponse, AQIResponse] = await Promise.all([
            fetch(weatherURL),
            fetch(AQIURL).catch(() => null)
        ]);

        if (!weatherResponse.ok) {
            throw new Error(`Weather API responded with ${weatherResponse.status}`);
        }

        const weatherData = await weatherResponse.json();
        let Aqi_UvData = null;

        if (AQIResponse && AQIResponse.ok) {
            Aqi_UvData = await AQIResponse.json();
        }

        runWithTransition(() => {
            updateWeather(weatherData);
            updateAQI(Aqi_UvData, weatherData.daily?.uv_index_max?.[0] ?? 0);
        });
        return true;
    } catch (e) {
        console.error(`Failed to load data for ${cityLabel}:`, e);
        showToast(`Could not load live data for ${cityLabel}. Showing default weather.`);
        defaultData();
        return false;
    }
}

async function FetchCities(city) {
    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Geocoding API responded with ${response.status}`);
        }
        const data = await response.json();
        if (!Array.isArray(data.results)) {
            return [];
        }

        return data.results.map((item) => ({
            city: item.name,
            country: item.country || item.admin1 || '',
            admin1: item.admin1 || '',
            latitude: item.latitude,
            longitude: item.longitude
        }));
    } catch (error) {
        console.error(`Failed to load cities:`, error);
        showToast(`Failed to search cities. Please check your connection.`);
        return [];
    }
}

function saveCity(cityObj) {
    try {
        localStorage.setItem(`lastcity`, JSON.stringify(cityObj));
    } catch (e) {
        console.warn(`Could not save city to localStorage:`, e);
    }
}

function getCity() {
    try {
        const raw = localStorage.getItem(`lastcity`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (
            parsed &&
            typeof parsed === 'object' &&
            typeof parsed.latitude === 'number' &&
            typeof (parsed.longitude ?? parsed.longtitude) === 'number'
        ) {
            return parsed;
        }
        localStorage.removeItem(`lastcity`);
        return null;
    } catch (e) {
        localStorage.removeItem(`lastcity`);
        return null;
    }
}

function updateLocationDate(city, country) {
    address.textContent = country ? `${city}, ${country}` : city;
    const date = new Date();
    const dayNum = date.getDate();
    time.textContent = `${DayArray[date.getDay()]}, ${MonthArray[date.getMonth()]} ${dayNum < 10 ? `0${dayNum}` : dayNum}`;
}

async function updateData(data) {
    const cityName = data.city || data.name || 'Unknown';
    const countryName = data.country || '';
    const lat = data.latitude;
    const lon = data.longitude ?? data.longtitude;

    updateLocationDate(cityName, countryName);
    const loaded = await changeData(lat, lon, cityName);

    if (loaded) {
        saveCity({
            city: cityName,
            country: countryName,
            latitude: lat,
            longitude: lon
        });
    }

    clearInterval(timer);
    timer = setInterval(() => {
        const saved = getCity();
        if (saved) {
            changeData(saved.latitude, saved.longitude, saved.city);
        }
    }, 60 * 60 * 1000);
}

function check(key) {
    if (key >= 'a' && key <= 'z') return true;
    if (key >= 'A' && key <= 'Z') return true;
    if (key === ' ' || key === '-' || key === '.' || key === ',' || key === `'`) return true;
    return false;
}

function checkCity(city) {
    const trimmed = city.trim();
    if (trimmed === "") return false;

    for (const char of trimmed) {
        if (!check(char) && !/\p{L}/u.test(char)) return false;
    }
    return true;
}

function createBoxNode(cityObj) {
    const listNode = document.createElement(`li`);
    const cityNode = document.createElement(`span`);
    const countryNode = document.createElement(`span`);

    cityNode.textContent = cityObj.city;
    countryNode.textContent = cityObj.admin1 && cityObj.admin1 !== cityObj.city && cityObj.country
        ? `${cityObj.admin1}, ${cityObj.country}`
        : cityObj.country;

    cityNode.classList.add(`city-name`);
    countryNode.classList.add(`city-country`);

    listNode.append(cityNode, countryNode);
    return listNode;
}

function renderSuggestions(results) {
    suggestionBox.replaceChildren();

    if (!results || results.length === 0) {
        suggestionBox.append(noSearchNode);
        suggestionBox.classList.remove(`hidden`);
        return;
    }

    for (let idx = 0; idx < results.length && idx < 5; idx++) {
        const cityObj = results[idx];
        const li = createBoxNode(cityObj);
        li.addEventListener('mousedown', (event) => {
            // mousedown fires before input blur so selection never gets cancelled
            event.preventDefault();
            inputBox.value = cityObj.country ? `${cityObj.city}, ${cityObj.country}` : cityObj.city;
            suggestionBox.classList.add(`hidden`);
            inputBox.blur();
            updateData(cityObj);
        });
        suggestionBox.append(li);
    }

    suggestionBox.classList.remove(`hidden`);
}

async function handleCitySubmit() {
    const query = inputBox.value.split(',')[0].trim();
    if (!checkCity(query)) {
        renderSuggestions([]);
        return;
    }

    let match = cityArr.find((obj) => obj.city.toLowerCase() === query.toLowerCase());
    if (!match) {
        const freshResults = await FetchCities(query);
        cityArr = freshResults;
        if (freshResults.length === 0) {
            renderSuggestions([]);
            return;
        }
        match = freshResults.find((obj) => obj.city.toLowerCase() === query.toLowerCase()) || freshResults[0];
    }

    suggestionBox.classList.add(`hidden`);
    inputBox.value = match.country ? `${match.city}, ${match.country}` : match.city;
    inputBox.blur();
    updateData(match);
}

searchBtn.addEventListener('click', () => {
    handleCitySubmit();
});

inputBox.addEventListener(`input`, () => {
    const rawValue = inputBox.value.split(',')[0].trim();
    clearTimeout(searchDebounce);

    if (rawValue === "") {
        cityArr = [];
        suggestionBox.replaceChildren();
        suggestionBox.classList.add(`hidden`);
        return;
    }

    if (!checkCity(rawValue)) {
        renderSuggestions([]);
        return;
    }

    searchDebounce = setTimeout(async () => {
        const results = await FetchCities(rawValue);
        // Ignore stale responses if the user already cleared or changed the input
        if (inputBox.value.split(',')[0].trim() !== rawValue) return;
        cityArr = results;
        renderSuggestions(results);
    }, 250);
});

inputBox.addEventListener(`keydown`, (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        clearTimeout(searchDebounce);
        handleCitySubmit();
    } else if (event.key === 'Escape') {
        suggestionBox.classList.add(`hidden`);
        inputBox.blur();
    }
});

inputBox.addEventListener(`focus`, () => {
    if (suggestionBox.children.length > 0 && inputBox.value.trim() !== "") {
        suggestionBox.classList.remove(`hidden`);
    }
});

document.addEventListener(`click`, (event) => {
    if (searchWrapper && !searchWrapper.contains(event.target)) {
        suggestionBox.classList.add(`hidden`);
    }
});
