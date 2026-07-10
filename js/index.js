let listOfAllCountries = document.querySelector("#global-country");
const wrapper = document.getElementById("global-country-custom");
const trigger = wrapper.querySelector(".custom-select-trigger");
const dropdown = wrapper.querySelector(".custom-select-dropdown");
const optionsContainer = wrapper.querySelector(".custom-select-options");
const searchInput = wrapper.querySelector(".custom-select-search input");
let viewHeaderCard = document.querySelector(
  ".view-header-card .view-header-selection img",
);
const selectedText = wrapper.querySelector(".selected-text");
const selectedFlag = wrapper.querySelector(".flag");
const API_KEY = "rc_live_762f069382eb431a80859f2f2d45e420";
let selectedCountry = null;
let selectedDestination = document.querySelector("#selected-destination");
let holidaysContent = document.querySelector("#holidays-content");
let holidaysSelection = document.querySelector("#holidays-selection");
let clearSelectionBtn = document.querySelector("#clear-selection-btn");
let dashboardCountryInfoSection = document.querySelector(
  "#dashboard-country-info-section",
);
let eventsView = document.querySelector("#events-view .view-header-selection");
eventsView.style.display = "none";

let weatherView = document.querySelector(
  "#weather-view .view-header-selection",
);
weatherView.style.display = "none";

let longWeekendView = document.querySelector(
  "#long-weekends-view .view-header-selection",
);
longWeekendView.style.display = "none";

let sunTimesView = document.querySelector(
  "#sun-times-view .view-header-selection",
);
sunTimesView.style.display = "none";

let eventsContent = document.querySelector("#events-content");
let plansContent = document.querySelector("#plans-content");
let plans = [];

async function getAvailableCountries() {
  let response = await fetch("https://date.nager.at/api/v3/AvailableCountries");
  response = await response.json();

  optionsContainer.innerHTML = "";

  for (let i = 0; i < response.length; i++) {
    const country = response[i];

    const countryOption = document.createElement("div");
    countryOption.className = "custom-select-option";

    countryOption.dataset.value = country.countryCode;
    countryOption.dataset.name = country.name;

    countryOption.innerHTML = `
      <img
        src="https://flagcdn.com/w40/${country.countryCode.toLowerCase()}.png"
        alt="${country.countryCode}"
        class="flag-img"
      />

      <span class="country-name">${country.name}</span>

      <span class="country-code">${country.countryCode}</span>
    `;

    optionsContainer.append(countryOption);
  }
}
getAvailableCountries();

trigger.addEventListener("click", () => {
  trigger.classList.toggle("open");

  dropdown.classList.toggle("open");
});
document.addEventListener("click", (e) => {
  if (!wrapper.contains(e.target)) {
    dropdown.classList.remove("open");
    trigger.classList.remove("open");
  }
});
searchInput.addEventListener("input", () => {
  const search = searchInput.value.toLowerCase();

  const options = optionsContainer.querySelectorAll(".custom-select-option");

  options.forEach((option) => {
    const name = option.dataset.name.toLowerCase();

    option.style.display = name.includes(search) ? "flex" : "none";
  });
});

optionsContainer.addEventListener("click", (e) => {
  const option = e.target.closest(".custom-select-option");

  if (!option) return;

  selectedCountry = option.dataset.name;

  selectedText.textContent = option.dataset.name;

  selectedFlag.innerHTML = option.querySelector(".flag-img").outerHTML;

  document
    .querySelectorAll(".custom-select-option")
    .forEach((option) => option.classList.remove("selected"));

  option.classList.add("selected");

  dropdown.classList.remove("open");
  trigger.classList.remove("open");

  setCounrtyStats(selectedCountry, option.dataset.value);
});
let eventsViewSmallLineTitle = document.querySelector(
  "#events-view .view-header-content",
);
//get info about selected country
async function getCountryInfo(countryName) {
  try {
    let response = await fetch(
      `https://api.restcountries.com/countries/v5?q=${countryName}`,
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
        },
      },
    );

    response = await response.json();
    setSunTimes(
      response.data.objects[0].capitals[0].name,
      response.data.objects[0].coordinates.lat,
      response.data.objects[0].coordinates.lng,
    );

    // console.log(response.data.objects[0].codes.alpha_2);
    dashboardCountryInfoSection.style.display = "block";
    holidaysSelection.style.display = "block";
    setDashboardInfo(response.data.objects[0]);
    let selectionFlag = document.querySelector(
      "#holidays-selection .selection-flag",
    );

    selectionFlag.src = `https://flagcdn.com/w40/${response.data.objects[0].codes.alpha_2.toLowerCase()}.png`;
    selectionFlag.nextElementSibling.innerHTML =
      response.data.objects[0].names.common;
    // setDashboardInfo(response.data.objects[0]);

    //set counrty info and stats
    //set holiday
    getHolidays(response.data.objects[0]);
    //set events
    // getEvents(response.data.objects[0]);
    let selectionEventFlag = document.querySelector(
      "#events-view .current-selection-badge img",
    );

    changeSmallFlag(
      selectionEventFlag,
      eventsView,
      response.data.objects[0].codes.alpha_2.toLowerCase(),
      response.data.objects[0].names.common,
      response.data.objects[0].capitals[0].name,
    );

    longWeekendView.style.display = "block";
    let longWeekendViewFlag = document.querySelector(
      "#long-weekends-view .current-selection-badge img",
    );

    longWeekendViewFlag.src = `https://flagcdn.com/w40/${response.data.objects[0].codes.alpha_2.toLowerCase()}.png`;
    longWeekendViewFlag.nextElementSibling.innerHTML =
      response.data.objects[0].names.common;

    eventsViewSmallLineTitle.innerHTML = `<h2>Events Explorer</h2>
                <p>Discover concerts, sports, theatre and more in ${response.data.objects[0].capitals[0].name}</p>`;
    let selectionWeatherFlag = document.querySelector(
      "#weather-view .current-selection-badge img",
    );
    let selectionSunSetFlag = sunTimesView.querySelector("img");

    changeSmallFlag(
      selectionWeatherFlag,
      weatherView,
      response.data.objects[0].codes.alpha_2.toLowerCase(),
      response.data.objects[0].names.common,
      response.data.objects[0].capitals[0].name,
    );
    changeSmallFlag(
      selectionSunSetFlag,
      sunTimesView,
      response.data.objects[0].codes.alpha_2.toLowerCase(),
      response.data.objects[0].names.common,
      response.data.objects[0].capitals[0].name,
    );

    getEvents();
    //weather
    weatherContent.innerHTML = "";
    getWeather(response.data.objects[0].coordinates);
    //long vacction
    getLongHoliday(response.data.objects[0]);
  } catch (error) {
    selectedCountry = null;
    console.log(error);
  }
}
selectedDestination.style.display = "none";

function changeSmallFlag(
  country,
  holder,
  countryCode,
  countryName,
  countryCapital,
) {
  country.src = `https://flagcdn.com/w40/${countryCode}.png`;
  country.nextElementSibling.innerHTML = countryName;
  country.nextElementSibling.nextElementSibling.innerHTML = countryCapital;
  holder.style.display = "block";
}

dashboardCountryInfoSection.style.display = "none";
function setCounrtyStats(cName, cCode) {
  selectedDestination.style.display = "flex";
  let x = document.querySelector("#selected-country-flag");
  x.src = `https://flagcdn.com/w80/${cCode.toLowerCase()}.png`;
  let selectedCountryName = document.querySelector("#selected-country-name");
  selectedCountryName.innerHTML = cName;
  let selectedCityName = document.querySelector("#selected-city-name");
  selectedCityName.style.display = "none";
}

clearSelectionBtn.addEventListener("click", function () {
  selectedDestination.style.display = "none";
  selectedCountry = null;
  selectedText.textContent = "Select Country";

  selectedFlag.innerHTML = null;

  document
    .querySelectorAll(".custom-select-option")
    .forEach((option) => option.classList.remove("selected"));

  dropdown.classList.remove("open");
  trigger.classList.remove("open");
  dashboardCountryInfoSection.style.display = "none";
  holidaysContent.innerHTML = "";
  holidaysSelection.style.display = "none";
  eventsContent.innerHTML = "";
  eventsView.style.display = "none";
  weatherView.style.display = "none";
  eventsViewSmallLineTitle.innerHTML = `<h2>Events Explorer</h2>
                <p>Discover concerts, sports, theatre and more in ...</p>`;
  longWeekendView.style.display = "none";
  lwContent.innerHTML = "";
  weatherContent.innerHTML = "";
  let w = document.querySelector("#weather-view .view-header-content p");
  w.innerHTML = `heck 7-day weather forecasts for ...`;
  sunTimesView.style.display = "none";
});

function setDashboardInfo(country) {
  dashboardCountryInfoSection.style.display = "block";
  let dashboardCountryInfoImg = document.querySelector(
    "#dashboard-country-info .dashboard-country-flag",
  );
  dashboardCountryInfoImg.src = `https://flagcdn.com/w160/${country.codes.alpha_2.toLowerCase()}.png`;
  let dashboardCountryInfoH3 = document.querySelector(
    "#dashboard-country-info .dashboard-country-header .dashboard-country-title h3",
  );
  dashboardCountryInfoH3.innerHTML = country.names.common;
  dashboardCountryInfoH3.nextElementSibling.innerHTML = country.names.official;
  dashboardCountryInfoH3.nextElementSibling.nextElementSibling.innerHTML = `${country.region} • ${country.subregion}`;

  let countryLocalTime = document.querySelector("#country-local-time");
  // countryLocalTime.innerHTML = new Date(
  //   country._meta.lastUpdatedTimestamp * 1000,
  // ).toLocaleTimeString("en-US", {
  //   hour: "2-digit",
  //   minute: "2-digit",
  //   second: "2-digit",
  //   hour12: true,
  // });

  countryLocalTime.nextElementSibling.innerHTML = country.timezones;

  let countryInformations = document.querySelectorAll(
    "#dashboard-country-info .dashboard-country-grid .dashboard-country-detail span.value",
  );
  countryInformations[0].innerHTML = country.capitals[0].name;
  countryInformations[1].innerHTML = country.population.toLocaleString();
  countryInformations[2].innerHTML =
    country.area.kilometers.toLocaleString("en-US") + " km²";
  countryInformations[3].innerHTML = country.continents;
  countryInformations[4].innerHTML = "+" + country.calling_codes;
  countryInformations[5].innerHTML = country.cars.driving_side;
  countryInformations[6].innerHTML = country.date.start_of_week;

  let dashboardCountryExtras = document.querySelectorAll(
    "#dashboard-country-info .dashboard-country-extras .dashboard-country-extra div.extra-tags",
  );
  //Egyptian Pound (EGP £)
  dashboardCountryExtras[0].children[0].innerHTML = `${country.currencies[0].name} (${country.currencies[0].code} ${country.currencies[0].symbol})`;
  dashboardCountryExtras[1].children[0].innerHTML = country.languages[0].name;
  // country.borders
  for (let i = 0; i < country.borders.length; i++) {
    let borderx = document.createElement("span");
    borderx.className = "extra-tag border-tag";
    borderx.innerHTML = country.borders[i];
    dashboardCountryExtras[2].append(borderx);
  }

  let dashboardCountryOnMap = document.querySelector(
    "#dashboard-country-info div.dashboard-country-actions a",
  );
  dashboardCountryOnMap.href = country.links.google_maps;
}

let globalSearchBtn = document.querySelector("#global-search-btn");
globalSearchBtn.addEventListener("click", function () {
  if (!selectedCountry) return; //pop an erro message to user to ask for country first
  getCountryInfo(selectedCountry);
});

const sideTaps = document.querySelector("#sidebar");
const sections = document.querySelectorAll("main section");
let topHeader = document.querySelector("#top-header");
let now = new Date();

let formatted = now.toLocaleString("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});
let currentTimer = topHeader.querySelector(".header-actions span");
currentTimer.innerHTML = formatted;

sideTaps.addEventListener("click", function (e) {
  if (!e.target.closest("nav .nav-section a")) return;
  let selectedTap =
    e.target.closest("nav .nav-section a").dataset.view + "-view";

  const viewTapName = e.target.closest("nav .nav-section a").dataset.view;
  e.preventDefault();
  history.replaceState(null, "", "#/" + viewTapName);

  let currentHeader = topHeader.querySelector(".header-title h1");
  currentHeader.innerHTML = viewTapName
    .replaceAll("-", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
  const now = new Date();

  const formatted = now.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  currentTimer.innerHTML = formatted;

  sections.forEach(function (sec) {
    //remove any prev active and when found the taped set it with acitve class
    sec.classList.remove("active");
    if (sec.id == selectedTap) {
      let navItems = document.querySelectorAll(".sidebar-nav .nav-item");
      // window.location.hash =e.target.closest("nav .nav-section a").dataset.view;

      navItems.forEach((item) => {
        item.classList.remove("active");
      });
      sec.classList.add("active");
      e.target.closest("nav .nav-section a").classList.add("active");
    }
  });
});

//holidays
var holidayCount = 0;
var eventCount = 0;
var longWeekendCount = 0;

const allCount = document.querySelector("#filter-all-count");
const holidayFilterCount = document.querySelector("#filter-holiday-count");
const eventFilterCount = document.querySelector("#filter-event-count");
const lwFilterCount = document.querySelector("#filter-lw-count");
let clearAllPlansBtn = document.querySelector("#clear-all-plans-btn");
clearAllPlansBtn.addEventListener("click", clearAllPlans);
loadPlans();
function clearAllPlans() {
  plans = [];

  holidayCount = 0;
  eventCount = 0;
  longWeekendCount = 0;

  savePlans();
  renderPlans();
  updateFilterCounts();
}
function addToPlans(title, type, startDate, description) {
  const id = `${title}-${startDate}`;

  const alreadyExists = plans.some((plan) => plan.id === id);

  if (alreadyExists) {
    return; // don't add it again
  }

  const plan = {
    id,
    title,
    type,
    startDate,
    description,
  };

  plans.push(plan);

  if (plan.type === "holiday") {
    holidayCount++;
  } else if (plan.type === "event") {
    eventCount++;
  } else {
    longWeekendCount++;
  }

  savePlans();
  renderPlans();
  updateFilterCounts();
}

function updateFilterCounts() {
  allCount.textContent = plans.length;
  holidayFilterCount.textContent = holidayCount;
  eventFilterCount.textContent = eventCount;
  lwFilterCount.textContent = longWeekendCount;
}

function savePlans() {
  localStorage.setItem("plans", JSON.stringify(plans));
  localStorage.setItem(
    "planStats",
    JSON.stringify({
      holidayCount,
      eventCount,
      longWeekendCount,
      total: plans.length,
    }),
  );
}

function loadPlans() {
  const saved = localStorage.getItem("plans");
  const savedStats = localStorage.getItem("planStats");
  if (saved) {
    plans = JSON.parse(saved);
    renderPlans();
  }
  if (savedStats && plans.length > 0) {
    const stats = JSON.parse(savedStats);

    holidayCount = stats.holidayCount;
    eventCount = stats.eventCount;
    longWeekendCount = stats.longWeekendCount;
  } else {
    holidayCount = 0;
    eventCount = 0;
    longWeekendCount = 0;
  }
  updateFilterCounts();
}

function renderPlans() {
  plansContent.innerHTML = "";

  if (plans.length === 0) {
    plansContent.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <i class="fa-solid fa-heart-crack"></i>
        </div>
        <h3>No Saved Plans Yet</h3>
        <p>
          Start exploring and save holidays, events, or long weekends
          you like!
        </p>
        <button class="btn-primary" id="start-exploring-btn">
          <i class="fa-solid fa-compass"></i> Start Exploring
        </button>
      </div>
    `;

    return;
  }

  plans.forEach((plan) => {
    const y = document.createElement("div");

    y.className = "plan-card";

    y.innerHTML = `
      <span class="plan-card-type ${plan.type.toLowerCase()}">${plan.type}</span>

      <div class="plan-card-content">
        <h4>${plan.title}</h4>

        <div class="plan-card-details">
          <div>${plan.startDate}</div>
          <div>${plan.description}</div>
        </div>

        <div class="plan-card-actions">
          <button class="btn-plan-remove">
            Remove
          </button>
        </div>
      </div>
    `;

    y.querySelector(".btn-plan-remove").addEventListener("click", () => {
      removePlan(plan.id);
    });

    plansContent.append(y);
  });
}

function removePlan(id) {
  const plan = plans.find((plan) => plan.id === id);

  if (!plan) return;

  if (plan.type === "holiday") {
    holidayCount--;
  } else if (plan.type === "event") {
    eventCount--;
  } else {
    longWeekendCount--;
  }

  plans = plans.filter((plan) => plan.id !== id);

  savePlans();
  renderPlans();
  updateFilterCounts();
  if (plans.length == 0) {
    plansContent.innerHTML = `
                            <div class="empty-state">
                              <div class="empty-icon">
                                <i class="fa-solid fa-heart-crack"></i>
                              </div>
                              <h3>No Saved Plans Yet</h3>
                              <p>
                                Start exploring and save holidays, events, or long weekends
                                you like!
                              </p>
                              <button class="btn-primary" id="start-exploring-btn">
                                <i class="fa-solid fa-compass"></i> Start Exploring
                              </button>
                            </div>
                          `;
  }
}

window.addToPlans = addToPlans;

async function getHolidays(country, year = 2026) {
  try {
    let response = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${country.codes.alpha_2.toLowerCase()}`,
    );
    response = await response.json();
    for (let i = 0; i < response.length; i++) {
      let x = document.createElement("div");
      let month = new Date(response[i].date).toLocaleString("en-US", {
        month: "short",
      });
      let day = new Date(response[i].date).toLocaleString("en-US", {
        weekday: "long",
      });

      x.className = "holiday-card";
      x.innerHTML = `<div class="holiday-card-header">
                      <div class="holiday-date-box">
                        <span class="day">${i + 1}</span>
                        <span class="month">${month}</span>
                      </div>
                      <button class="holiday-action-btn">
                        <i class="fa-regular fa-heart"></i>
                      </button>
                    </div>
                    <h3>${response[i].name}</h3>
                    <p class="holiday-name">${response[i].localName}</p>
                    <div class="holiday-card-footer">
                      <span class="holiday-day-badge">
                        <i class="fa-regular fa-calendar"></i> ${day}
                      </span>
                      <span class="holiday-type-badge">${response[i].types[0]}</span>
                    </div>`;
      let loveBtn = x.querySelector(".holiday-action-btn");
      loveBtn.addEventListener("click", function (e) {
        addToPlans(
          response[i].name,
          "holiday",
          response[i].date,
          response[i].localName,
        );
      });
      holidaysContent.append(x);
    }
  } catch (error) {
    console.log(error);
  }
}

async function getEvents() {
  let eventsView = document.querySelector("#events-view");
  eventsView.classList;
  try {
    let response = await fetch(
      "https://app.ticketmaster.com/discovery/v2/events.json?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y&city=New York&countryCode=US&size=10",
    );
    response = await response.json();
    let events = response._embedded.events;

    for (let i = 0; i < events.length; i++) {
      let formatted = new Date(events[i].dates.start.dateTime).toLocaleString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        },
      );
      let x = document.createElement("div");
      x.className = "event-card";
      x.innerHTML = `<div class="event-card-image">
                          <img
                            src="${events[i].images[0].url}"
                            alt="Jazz Night"
                          />
                          <span class="event-card-category">${events[i].classifications[0].segment.name}</span>
                          <button class="event-card-save">
                            <i class="fa-regular fa-heart"></i>
                          </button>
                        </div>
                        <div class="event-card-body">
                          <h3>${events[i]._embedded.venues[0].name}</h3>
                          <div class="event-card-info">
                            <div>
                              <i class="fa-regular fa-calendar"></i>${formatted}
                            </div>
                            <div>
                              <i class="fa-solid fa-location-dot"></i>${events[i]._embedded.venues[0].address.line1}
                            </div>
                          </div>
                          <div class="event-card-footer">
                            <button class="btn-event">
                              <i class="fa-regular fa-heart"></i> Save
                            </button>
                            <a href="${events[i].url}" class="btn-buy-ticket" target="_blank">
                              <i class="fa-solid fa-ticket"></i> Buy Tickets
                            </a>
                          </div>
                        </div>`;
      const saveBtn = x.querySelector(".event-card-save");

      saveBtn.addEventListener("click", () => {
        console.log("-----569+98------------++++++");

        addToPlans(
          events[i]._embedded.venues[0].name,
          "event",
          formatted,
          events[i].classifications[0].segment.name,
        );
      });
      eventsContent.append(x);
    }
  } catch (error) {
    console.log(error);
  }
}

let lwContent = document.querySelector("#lw-content");
async function getLongHoliday(country) {
  lwContent.innerHTML = "";
  try {
    let response = await fetch(
      `https://date.nager.at/api/v3/LongWeekend/${2026}/${country.codes.alpha_2.toLowerCase()}`,
    );
    response = await response.json();

    for (let i = 0; i < response.length; i++) {
      let x = document.createElement("div");

      const start = new Date(response[i].startDate);
      const end = new Date(response[i].endDate);

      const startFormatted = start.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      const endFormatted = end.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      let y = document.createElement("div");
      y.className = "lw-days-visual";
      const totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

      const iterations = Math.min(totalDays, 5);
      let smallDaysIcons = "";

      for (let j = 0; j < iterations; j++) {
        const current = new Date(start);
        current.setDate(start.getDate() + j);

        const dayName = current.toLocaleDateString("en-US", {
          weekday: "short",
        });

        const dayNumber = current.getDate();
        const isWeekend = dayName === "Fri" || dayName === "Sat";
        smallDaysIcons += `
                            <div class="lw-day ${isWeekend ? "weekend" : ""}">
                              <span class="name">${dayName}</span>
                              <span class="num">${dayNumber}</span>
                            </div>
                          `;
      }
      y.innerHTML = smallDaysIcons;

      x.className = "lw-card";
      x.innerHTML = `<div class="lw-card-header">
                      <span class="lw-badge">
                        <i class="fa-solid fa-calendar-days"></i> ${response[i].dayCount} Days
                      </span>
                      <button class="holiday-action-btn">
                        <i class="fa-regular fa-heart"></i>
                      </button>
                    </div>
                    <h3>Long Weekend #${i + 1}</h3>
                    <div class="lw-dates">
                      <i class="fa-regular fa-calendar"></i> ${startFormatted} - ${endFormatted}
                    </div>
                    ${
                      response[i].needBridgeDay
                        ? `<div class="lw-info-box warning">
                      <i class="fa-solid fa-info-circle"></i> Requires taking a
                      bridge day off
                    </div>`
                        : `
                      <div class="lw-info-box success">
                      <i class="fa-solid fa-check-circle"></i> No extra days off needed!
                    </div>`
                    }
                    
                    ${y.outerHTML}
                    </div>`;
      const heartBtn = x.querySelector(".holiday-action-btn");

      heartBtn.addEventListener("click", () => {
        addToPlans(
          `Long Weekend #${i + 1}`, // title
          "longweekend", // type
          `${startFormatted} - ${endFormatted}`, // startDate
          response[i].needBridgeDay
            ? "Requires taking a bridge day off"
            : "No extra days off needed!",
          `${response[i].dayCount} Days`, // description
        );
      });
      lwContent.append(x);
    }
  } catch (error) {
    console.log(error);
  }
}
let weatherContent = document.querySelector("#weather-content");
async function getWeather(coordinates) {
  try {
    let response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coordinates.lat}&longitude=${coordinates.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`,
    );
    response = await response.json();
    weatherContent.innerHTML = "";
    setWeatherHeroCard(
      response.current,
      response.current_units,
      response.timezone,
      response.daily.temperature_2m_max[0],
      response.daily.temperature_2m_min[0],
      response.hourly.precipitation_probability[0],
    );

    setWeatherhourlyData(response.current.time, response.hourly);

    setWeatherFullSection(response.daily);
    let w = document.querySelector("#weather-view .view-header-content p");
    w.innerHTML = `heck 7-day weather forecasts for ${response.timezone.split("/")[1]}`;
  } catch (error) {
    console.log(error);
  }
}
const weatherCodes = {
  0: "Clear sky",

  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",

  45: "Fog",
  48: "Depositing rime fog",

  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",

  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",

  71: "Slight snowfall",
  73: "Moderate snowfall",
  75: "Heavy snowfall",

  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",

  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};
function setWeatherHeroCard(
  current,
  units,
  capital,
  todayMaxTemp,
  todayMinTemp,
  perceptionPercentage,
) {
  const date = new Date(current.time);
  const formatted = date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const city = capital.split("/")[1];

  let weatherHero = document.createElement("div");
  weatherHero.classList.add("weather-hero-card");

  if (current.weather_code < 5) {
    weatherHero.classList.add("weather-sunny");
  } else if (current.weather_code > 40 && current.weather_code < 50) {
    weatherHero.classList.add("weather-foggy");
  } else if (current.weather_code > 50 && current.weather_code < 60) {
    weatherHero.classList.add("weather-cloudy");
  } else if (
    (current.weather_code > 60 && current.weather_code < 70) ||
    (current.weather_code >= 80 && current.weather_code < 90)
  ) {
    weatherHero.classList.add("weather-rainy");
  } else if (current.weather_code > 70 && current.weather_code < 80) {
    weatherHero.classList.add("weather-snowy");
  } else {
    weatherHero.classList.add("weather-stormy");
  }
  //change sunny based on temp
  weatherHero.innerHTML = `<div class="weather-location">
                  <i class="fa-solid fa-location-dot"></i>
                  <span>${city}</span>
                  <span class="weather-time">${formatted}</span>
                </div>
                <div class="weather-hero-main">
                  <div class="weather-hero-left">
                    <div class="weather-hero-icon">
                      <i class="fa-solid fa-sun"></i>
                    </div>
                    <div class="weather-hero-temp">
                      <span class="temp-value">${Math.round(current.temperature_2m)}</span>
                      <span class="temp-unit"> °C</span>
                    </div>
                  </div>
                  <div class="weather-hero-right">
                    <div class="weather-condition">${weatherCodes[current.weather_code]}</div>
                    <div class="weather-feels">Feels like ${Math.round(current.apparent_temperature)} °C</div>
                    <div class="weather-high-low">
                      <span class="high"
                        ><i class="fa-solid fa-arrow-up"></i> ${Math.round(todayMaxTemp)}°</span
                      >
                      <span class="low"
                        ><i class="fa-solid fa-arrow-down"></i> ${Math.round(todayMinTemp)}°</span
                      >
                    </div>
                  </div>
                </div>`;
  let weatherGridDetails = document.createElement("div");
  weatherGridDetails.className = "weather-details-grid";
  weatherGridDetails.innerHTML = `<div class="weather-detail-card">
                  <div class="detail-icon humidity">
                    <i class="fa-solid fa-droplet"></i>
                  </div>
                  <div class="detail-info">
                    <span class="detail-label">Humidity</span>
                    <span class="detail-value">${current.relative_humidity_2m}%</span>
                  </div>
                </div>
                <div class="weather-detail-card">
                  <div class="detail-icon wind">
                    <i class="fa-solid fa-wind"></i>
                  </div>
                  <div class="detail-info">
                    <span class="detail-label">Wind</span>
                    <span class="detail-value">${Math.round(current.wind_speed_10m)} km/h</span>
                  </div>
                </div>
                <div class="weather-detail-card">
                  <div class="detail-icon uv">
                    <i class="fa-solid fa-sun"></i>
                  </div>
                  <div class="detail-info">
                    <span class="detail-label">UV Index</span>
                    <span class="detail-value">${Math.round(current.uv_index)}</span>
                  </div>
                </div>
                <div class="weather-detail-card">
                  <div class="detail-icon precip">
                    <i class="fa-solid fa-cloud-rain"></i>
                  </div>
                  <div class="detail-info">
                    <span class="detail-label">Precipitation</span>
                    <span class="detail-value">${perceptionPercentage}%</span>
                  </div>
                </div>`;
  weatherContent.append(weatherHero);
  weatherContent.append(weatherGridDetails);
}

function setWeatherhourlyData(currentTime, tempForEachHour) {
  let x = document.createElement("div");
  x.className = "weather-section";

  let startIndex = new Date(currentTime).getHours();

  // Remaining hours including the current hour
  const availableHoursInDay = 24 - startIndex + 1;

  let atMostEightHours = document.createElement("div");
  atMostEightHours.className = "hourly-scroll";

  const avaiHOurs = Math.min(8, availableHoursInDay);
  for (let i = 0; i < avaiHOurs; i++) {
    let y = document.createElement("div");
    y.classList.add("hourly-item");
    let t = tempForEachHour.time[startIndex + i];
    let formattedTime = new Date(t).toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
    });
    if (i == 0) {
      y.classList.add("now");
    }
    let iconName = "";
    if (tempForEachHour.weather_code[startIndex + i] < 10) {
      iconName = "fa-sun";
    } else if (
      tempForEachHour.weather_code[startIndex + i] > 40 &&
      tempForEachHour.weather_code[startIndex + i] < 50
    ) {
      iconName = "fa-cloud-sun";
    } else if (
      (tempForEachHour.weather_code[startIndex + i] > 60 &&
        tempForEachHour.weather_code[startIndex + i] < 70) ||
      (tempForEachHour.weather_code[startIndex + i] > 80 &&
        tempForEachHour.weather_code[startIndex + i] < 90)
    ) {
      iconName = "fa-cloud-rain";
    } else if (
      tempForEachHour.weather_code[startIndex + i] > 70 &&
      tempForEachHour.weather_code[startIndex + i] < 80
    ) {
      iconName = "fa-snowflake";
    } else {
      iconName = "fa-cloud-bolt";
    }

    y.innerHTML = ` <span class="hourly-time">${i == 0 ? "Now" : formattedTime}</span>
                    <div class="hourly-icon">
                      <i class="fa-solid ${iconName}"></i>
                    </div>
                    <span class="hourly-temp">${Math.round(tempForEachHour.temperature_2m[startIndex + i])}°</span>`;
    atMostEightHours.append(y);
  }

  x.innerHTML = `<h3 class="weather-section-title">
                <i class="fa-solid fa-clock"></i> Hourly Forecast
              </h3>
              ${atMostEightHours.outerHTML}
              `;
  weatherContent.append(x);
}

function setWeatherFullSection(thisWeekTemp) {
  let x = document.createElement("div");
  x.className = "weather-section";

  let weekTempData = document.createElement("div");
  weekTempData.className = "forecast-list";

  for (let i = 0; i < thisWeekTemp.time.length; i++) {
    let y = document.createElement("div");
    y.classList.add("forecast-day");
    if (i == 0) {
      y.classList.add("today");
    }
    let iconName = "";
    if (thisWeekTemp.weather_code[i] < 10) {
      iconName = "fa-sun";
    } else if (
      thisWeekTemp.weather_code[i] > 40 &&
      thisWeekTemp.weather_code[i] < 50
    ) {
      iconName = "fa-cloud-sun";
    } else if (
      (thisWeekTemp.weather_code[i] > 60 &&
        thisWeekTemp.weather_code[i] < 70) ||
      (thisWeekTemp.weather_code[i] > 80 && thisWeekTemp.weather_code[i] < 90)
    ) {
      iconName = "fa-cloud-rain";
    } else if (
      thisWeekTemp.weather_code[i] > 70 &&
      thisWeekTemp.weather_code[i] < 80
    ) {
      iconName = "fa-snowflake";
    } else {
      iconName = "fa-cloud-bolt";
    }
    const day = new Date(thisWeekTemp.time[i]).toLocaleDateString("en-US", {
      weekday: "short",
    });

    const formattedDate = new Date(thisWeekTemp.time[i]).toLocaleDateString(
      "en-US",
      {
        day: "numeric",
        month: "short",
      },
    );

    y.innerHTML = `
                  <div class="forecast-day-name">
                    <span class="day-label">${day}</span>
                    <span class="day-date">${formattedDate}</span>
                  </div>
                  <div class="forecast-icon">
                    <i class="fa-solid ${iconName}"></i>
                  </div>
                  <div class="forecast-temps">
                    <span class="temp-max">${Math.round(thisWeekTemp.temperature_2m_max[i])}°</span>
                    <span class="temp-min">${Math.round(thisWeekTemp.temperature_2m_min[i])}°</span>
                  </div>
                    ${
                      thisWeekTemp.precipitation_probability_max[i] > 1
                        ? `
                        <div class="forecast-precip">
                          <i class="fa-solid fa-droplet"></i>
                          <span>${thisWeekTemp.precipitation_probability_max[i]}%</span>
                        </div>`
                        : ""
                    }
                `;

    weekTempData.append(y);
  }

  x.innerHTML = `<h3 class="weather-section-title">
                  <i class="fa-solid fa-calendar-week"></i> 7-Day Forecast
                </h3>
              ${weekTempData.outerHTML}
              `;
  weatherContent.append(x);
}

let convertBtn = document.querySelector("#convert-btn");
const API_KEY_FOR_CURRENCY = "f88c71b60a29261f1e645803";
let swapCurrenciesBtn = document.querySelector("#swap-currencies-btn");
swapCurrenciesBtn.addEventListener("click", function () {
  const fromCurrency = document.querySelector("#currency-from").value;
  const toCurrency = document.querySelector("#currency-to").value;
  const convertFromAmount = document.querySelector("#currency-amount").value;
  convertGivenAmount(fromCurrency, toCurrency, convertFromAmount);
});
convertBtn.addEventListener("click", function () {
  const fromCurrency = document.querySelector("#currency-from").value;
  const toCurrency = document.querySelector("#currency-to").value;
  const convertFromAmount = document.querySelector("#currency-amount").value;
  convertGivenAmount(fromCurrency, toCurrency, convertFromAmount);
});
async function convertGivenAmount(from, to, amount) {
  let response = await fetch(
    `https://v6.exchangerate-api.com/v6/${API_KEY_FOR_CURRENCY}/pair/${from}/${to}/${amount}`,
  );
  response = await response.json();

  let currencyResultFrom = document.querySelectorAll(
    "#currency-result .conversion-from span",
  );

  let num = Number(amount);
  let value = Number.isInteger(num)
    ? num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : num.toLocaleString("en-US");

  currencyResultFrom[0].innerHTML = value;
  currencyResultFrom[1].innerHTML = from;

  let currencyResultTo = document.querySelectorAll(
    "#currency-result .conversion-to span",
  );
  num = Number(response.conversion_result);
  value = Number.isInteger(num)
    ? num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : num.toLocaleString("en-US");

  currencyResultTo[0].innerHTML = value;
  currencyResultTo[1].innerHTML = to;

  let currencyResult = document.querySelector(
    "#currency-result .exchange-rate-info",
  );
  currencyResult.firstElementChild.innerHTML = `1 ${from} = ${response.conversion_rate} ${to}`;
  let lastUpdatedDate = new Date(response.time_last_update_utc);

  lastUpdatedDate = lastUpdatedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  currencyResult.firstElementChild.nextElementSibling.innerHTML = `Last updated: ${lastUpdatedDate}`;

  let popularCurrencies = document.querySelectorAll(
    "#popular-currencies .info",
  );

  let currencieExchangeListFromUsa = await fetch(
    `https://v6.exchangerate-api.com/v6/f88c71b60a29261f1e645803/latest/${from}`,
  );
  currencieExchangeListFromUsa = await currencieExchangeListFromUsa.json();

  for (let i = 0; i < popularCurrencies.length; i++) {
    popularCurrencies[i].nextElementSibling.innerHTML =
      currencieExchangeListFromUsa.conversion_rates[
        popularCurrencies[i].firstElementChild.innerHTML
      ];
  }
}

async function setSunTimes(capital, lat, lng) {
  const today = new Date().toISOString().split("T")[0];
  let response = await fetch(
    `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${today}&formatted=0`,
  );
  response = await response.json();

  const now = new Date();

  const formatted = now.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const day = now.toLocaleDateString("en-US", {
    weekday: "long",
  });

  let sunTimesContent = document.querySelector("#sun-times-content");
  let sunTimesContentLocation =
    sunTimesContent.querySelector(".sun-location h2");
  let sunTimesContentDate = sunTimesContent.querySelector(
    ".sun-date-display .date",
  );
  let sunTimesContentDateDay = sunTimesContent.querySelector(
    ".sun-date-display .day",
  );
  sunTimesContentDateDay.innerHTML = day;
  sunTimesContentDate.innerHTML = formatted;
  sunTimesContentLocation.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${capital}`;

  let sunTimesGrid = sunTimesContent.querySelectorAll(".sun-times-grid .time");

  let ww = [];
  ww.push(response.results.civil_twilight_begin);
  ww.push(response.results.sunrise);
  ww.push(response.results.solar_noon);

  ww.push(response.results.sunset);
  ww.push(response.results.civil_twilight_end);
  ww.push(response.results.day_length);
  for (let i = 0; i < ww.length - 1; i++) {
    let time = new Date(ww[i]);
    time = time.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    sunTimesGrid[i].innerHTML = time;
  }
  const dayLength = ww[5];

  const hours = Math.floor(dayLength / 3600);
  const minutes = Math.round((dayLength % 3600) / 60);
  const displayDayHours = hours + Math.floor(minutes / 60);
  const displayDayMinutes = minutes % 60;

  sunTimesGrid[5].innerHTML = `${displayDayHours}h ${displayDayMinutes}m`;

  // sunTimesGrid[5].innerHTML = `${hours}h ${minutes}m`;
  // Remaining (night) length
  let remainingHours = 24 - displayDayHours;
  let remainingMinutes = 60 - displayDayMinutes;

  if (remainingMinutes === 60) {
    remainingMinutes = 0;
  } else {
    remainingHours--;
  }

  const remainingTime = `${remainingHours}h ${remainingMinutes}m`;

  // Daylight percentage
  const daylightPercentage = ((dayLength / 86400) * 100).toFixed(2);

  let dayLengthStats = sunTimesContent.querySelectorAll(
    ".day-length-card .day-length-stats .value",
  );

  dayLengthStats[0].innerHTML = `${displayDayHours}h ${displayDayMinutes}m`;
  dayLengthStats[1].innerHTML = `${daylightPercentage}%`;
  dayLengthStats[2].innerHTML = remainingTime;

  // let dayLengthStats = sunTimesContent.querySelectorAll(
  //   ".day-length-card .day-length-stats .value",
  // );
  // const remainingSeconds = 86400 - dayLength;

  // const remainingHours = Math.floor(remainingSeconds / 3600);
  // const remainingMinutes = Math.round((remainingSeconds % 3600) / 60);

  // const remainingTime = `${remainingHours}h ${remainingMinutes}m`;
  // // for(let i=0;i<dayLengthStats.length;i++){
  // //   dayLengthStats[i]
  // // }
  // const daylightPercentage = Math.round((dayLength / 86400) * 100);
  // dayLengthStats[0].innerHTML = `${hours}h ${minutes}m`;
  // dayLengthStats[1].innerHTML = `${daylightPercentage} %`;
  // dayLengthStats[2].innerHTML = remainingTime;

  // sunTimesGrid[0].innerHTML = response.results
  // sunTimesGrid[1].innerHTML =
  // sunTimesGrid[2].innerHTML =
  // sunTimesGrid[3].innerHTML =
  // sunTimesGrid[4].innerHTML =
  // sunTimesGrid[5].innerHTML =
}
