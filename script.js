// Shared weather risk for shift planner

let latestWeatherRisk = null;
// ======================================
// WARMSHIFT AI - FRONTEND JAVASCRIPT
// ======================================


// 1. DATE AND GREETING

const dateElement = document.getElementById("todayDate");
const greetingElement = document.getElementById("greeting");

const now = new Date();

dateElement.textContent = now.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});

const hour = now.getHours();

if (hour < 12) {
    greetingElement.textContent = "Good morning, Worker 👋";
} else if (hour < 17) {
    greetingElement.textContent = "Good afternoon, Worker 👋";
} else {
    greetingElement.textContent = "Good evening, Worker 👋";
}


// 2. WEATHER RISK DEMONSTRATION

const analyzeBtn = document.getElementById("analyzeBtn");

analyzeBtn.addEventListener("click", analyzeWeather);

function analyzeWeather() {

    const temperature = Number(
        document.getElementById("tempInput").value
    );

    const visibility = Number(
        document.getElementById("visibilityInput").value
    );

    const wind = Number(
        document.getElementById("windInput").value
    );

    const location = document.getElementById("location").value.trim();

    const result = document.getElementById("riskResult");

    if (
        !location ||
        !Number.isFinite(temperature) ||
        !Number.isFinite(visibility) ||
        !Number.isFinite(wind) ||
        visibility < 0 ||
        wind < 0 ||
        visibility > 100 ||
        temperature < -100 ||
        temperature > 70
    ) {
        result.className = "risk-result high";
        result.innerHTML = `
            <h3>Invalid input</h3>
            <p>Enter a location and valid weather values within the supported ranges.</p>
            <p style="margin-top:10px">
                Demo assessment only. Not a certified weather warning.
            </p>
        `;
        return;
    }

    // Illustrative demo rules only.
    // These are not official safety thresholds.

    let risk = "Low";
    let message = "Review the weather before your shift.";
    let className = "low";

    if (
        temperature < 5 ||
        visibility < 0.5 ||
        wind >= 40
    ) {
        risk = "High";
        className = "high";
        message =
            "Conditions may require extra precautions. Check official local weather alerts, consider delaying outdoor work if unsafe, and follow your workplace safety procedures.";
    }

    else if (
        temperature < 12 ||
        visibility < 2 ||
        wind >= 25
    ) {
        risk = "Moderate";
        className = "moderate";
        message =
            "Review your clothing, visibility precautions and planned warming breaks before working outdoors.";
    }

    else {
        message =
            "No elevated risk detected by this simple demo rule. Continue following normal workplace safety procedures.";
    }

    result.className = "risk-result " + className;

const heading = document.createElement("h3");
heading.textContent = risk + " conditions - " + location;

const paragraph = document.createElement("p");
paragraph.textContent = message;

const note = document.createElement("p");
note.style.marginTop = "10px";
note.textContent = "Demo assessment only. Not a certified weather warning.";

result.replaceChildren(heading, paragraph, note);

    document.getElementById("temperature").textContent =
        temperature + "°C";

    document.getElementById("visibility").textContent =
        visibility + " km";

    document.getElementById("wind").textContent =
        wind + " km/h";

    const riskStatusEl = document.getElementById("riskStatus");
    riskStatusEl.textContent = risk;
    riskStatusEl.className = "stat-value risk-" + className;
}



// 3. SMART SHIFT PLANNER 2.0

const shiftForm = document.getElementById("shiftForm");

shiftForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const workerName =
        document.getElementById("workerName").value.trim();

    const hours = Number(
        document.getElementById("shiftHours").value
    );

    const startTime =
        document.getElementById("shiftStart").value;

    if (!workerName || !startTime ||
        !Number.isFinite(hours) || hours <= 0) {

        alert("Please enter valid shift details.");
        return;
    }

    // Get weather-based break interval

    const interval = getBreakInterval();

    if (interval === null) {
        alert("Please fetch live weather before planning your shift.");
        return;
    }

    const [startHour, startMinute] =
        startTime.split(":").map(Number);

    const start = startHour * 60 + startMinute;

    const end = start + hours * 60;

    const result =
        document.getElementById("shiftResult");

    const breakList =
        document.getElementById("breakList");

    // Display personalized message

    document.getElementById("shiftMessage").textContent =
        "Hello " + workerName +
        "! Your " + hours +
        "-hour demo schedule is ready." +
        " Winter Risk: " + latestWeatherRisk +
        " | Demo break interval: " + interval +
        " minutes.";

    breakList.replaceChildren();

    // Display risk information

    const riskItem = document.createElement("div");

    riskItem.className = "break-item";

    riskItem.textContent =
        "🌡️ Weather Risk: " + latestWeatherRisk;

    riskItem.style.color =
        latestWeatherRisk === "High" ? "#ef4444" :
        latestWeatherRisk === "Moderate" ? "#f59e0b" :
        "#22c55e";

    breakList.appendChild(riskItem);

    // Generate dynamic break schedule

    for (
        let elapsed = interval;
        elapsed < hours * 60;
        elapsed += interval
    ) {

        const breakTime = start + elapsed;

        const hour =
            Math.floor(breakTime / 60) % 24;

        const minute = breakTime % 60;

        const formattedTime = new Date(
            2000, 0, 1, hour, minute
        ).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
        });

        const item = document.createElement("div");

        item.className = "break-item";

        const heading = document.createElement("strong");

        heading.textContent =
            "☕ Suggested break: " + formattedTime;

        const description = document.createElement("p");

        if (latestWeatherRisk === "High") {

            description.textContent =
                "Review local safety guidance and whether outdoor work should continue.";

        } else if (latestWeatherRisk === "Moderate") {

            description.textContent =
                "Review your comfort and warm up if needed.";

        } else {

            description.textContent =
                "Take a rest and follow your workplace break policy.";
        }

        item.append(heading, description);

        breakList.appendChild(item);
    }

    // Calculate shift ending time

    const shiftEnd = new Date(
        2000, 0, 1,
        Math.floor(end / 60) % 24,
        end % 60
    ).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
    });

    const endItem = document.createElement("div");

    endItem.className = "break-item";

    endItem.textContent =
        "🏁 Planned shift end: " + shiftEnd;

    breakList.appendChild(endItem);

    // Safety disclaimer

    const note = document.createElement("p");

    note.style.marginTop = "15px";

    note.textContent =
        "Demonstration schedule only. Actual breaks must follow workplace safety policies and local conditions.";

    breakList.appendChild(note);

    result.classList.remove("hidden");

    result.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

});



// 4. SAFETY CHECK-IN

const checkinButtons =
    document.querySelectorAll(".check-btn");

const checkinMessage =
    document.getElementById("checkinMessage");

checkinButtons.forEach(button => {
    button.addEventListener("click", async () => {
        const token = sessionStorage.getItem("warmshiftAccessToken");
        checkinMessage.classList.add("has-update");
        if (!token) { checkinMessage.textContent = "Please sign in first."; return; }
        const status = button.dataset.status;
        button.disabled = true;
        try {
            const response = await fetch(AWS_API, {
                method: "POST",
                headers: {"Content-Type": "application/json", Authorization: "Bearer " + token},
                body: JSON.stringify({status, time: new Date().toISOString()})
            });
            if (!response.ok) throw new Error("HTTP " + response.status);
            checkinMessage.textContent = "Check-in accepted by AWS: " + status + ". No emergency alert was sent.";
        } catch (error) {
            checkinMessage.textContent = "Cloud check-in failed: " + error.message + ". No emergency alert was sent.";
        } finally { button.disabled = false; }
    });
});

// 5. NAVIGATION MENU & PLANNER TOGGLE

const menuToggle = document.getElementById("menuToggle");
const navDrawer = document.getElementById("navDrawer");
const navLinks = document.querySelectorAll(".nav-link");

function setMenuOpen(open) {
    if (!menuToggle || !navDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    navDrawer.classList.toggle("hidden", !open);
}

if (menuToggle && navDrawer) {
    menuToggle.addEventListener("click", function() {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        setMenuOpen(!isOpen);
    });

    document.addEventListener("click", function(event) {
        if (!event.target.closest(".navbar")) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            setMenuOpen(false);
        }
    });
}

navLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        navLinks.forEach(function(item) {
            item.classList.remove("active");
        });

        link.classList.add("active");
        setMenuOpen(false);

    });

});

const togglePlannerBtn = document.getElementById("togglePlannerBtn");
const shiftFormWrap = document.getElementById("shiftFormWrap");

if (togglePlannerBtn && shiftFormWrap) {
    togglePlannerBtn.addEventListener("click", function() {
        const isHidden = shiftFormWrap.classList.contains("hidden");
        shiftFormWrap.classList.toggle("hidden", !isHidden);
        togglePlannerBtn.setAttribute("aria-expanded", String(isHidden));
        if (isHidden) {
            const nameInput = document.getElementById("workerName");
            if (nameInput) nameInput.focus();
        }
    });
}


// 6. INITIAL DEMO WEATHER ANALYSIS

analyzeWeather();

console.log("WarmShift AI frontend loaded successfully!");

/* Live Weather API Integration */

async function fetchLiveWeather() {

    const city = document
        .getElementById("weatherCity")
        .value.trim();

    const status = document
        .getElementById("weatherStatus");

    const button = document
        .getElementById("fetchWeatherBtn");

    if (city === "") {
        status.textContent = "Please enter a city name.";
        return;
    }

    latestWeatherRisk = null;
    status.textContent = "Fetching weather data...";
    button.disabled = true;

    try {

        // Step 1: Find city coordinates

        const geoURL =
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) +
            "&count=1&language=en&format=json";

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("City search failed.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || !geoData.results.length) {
            throw new Error("City not found.");
        }

        const place = geoData.results[0];

        const latitude = place.latitude;
        const longitude = place.longitude;

        // Step 2: Fetch weather conditions

        const weatherURL =
            "https://api.open-meteo.com/v1/forecast" +
            "?latitude=" + latitude +
            "&longitude=" + longitude +
            "&current=temperature_2m,wind_speed_10m,visibility" +
            "&temperature_unit=celsius" +
            "&wind_speed_unit=kmh" +
            "&timezone=auto";

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather request failed.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        if (!current ||
            !Number.isFinite(current.temperature_2m) ||
            !Number.isFinite(current.wind_speed_10m) ||
            !Number.isFinite(current.visibility)) {
            throw new Error("Weather data is incomplete.");
        }

        const temperature = current.temperature_2m;

        const wind = current.wind_speed_10m;

        // Convert visibility from metres to kilometres

        const visibility = current.visibility / 1000;

        // Step 3: Calculate demo risk

        let risk = "Low";

        if (temperature < 5 ||
            visibility < 0.5 ||
            wind >= 40) {

            risk = "High";

        } else if (temperature < 12 ||
                   visibility < 2 ||
                   wind >= 25) {

            risk = "Moderate";
        }

        latestWeatherRisk = risk;
        const riskStatusEl = document.getElementById("riskStatus");
        riskStatusEl.textContent = risk;
        riskStatusEl.className = "stat-value risk-" + risk.toLowerCase();
        // Step 4: Update dashboard

        document.getElementById("temperature")
            .textContent = temperature + "°C";

        document.getElementById("visibility")
            .textContent = visibility.toFixed(2) + " km";

        document.getElementById("wind")
            .textContent = wind + " km/h";

        // Synchronize live weather with risk monitor

const riskBox = document.querySelector(".risk-result");

if (riskBox) {

    const heading = document.createElement("h3");

    heading.textContent =
        risk + " conditions - " +
        place.name + ", " + place.country;

    const description = document.createElement("p");

    if (risk === "High") {
        description.textContent =
            "Elevated winter risk detected by demo rules. Review local safety guidance.";
    } else if (risk === "Moderate") {
        description.textContent =
            "Review winter precautions and planned breaks.";
    } else {
        description.textContent =
            "No elevated winter risk detected by demo rules.";
    }

    const disclaimer = document.createElement("p");

    disclaimer.textContent =
        "Demo assessment only. Not a certified weather warning.";

    riskBox.replaceChildren(
        heading,
        description,
        disclaimer
    );

    riskBox.className = "risk-result " + risk.toLowerCase();
    riskBox.style.borderLeftColor = "";
}
            // Step 5: Display weather result

        status.textContent =
            "Location: " + place.name +
            ", " + place.country +
            " | Temperature: " + temperature + "°C" +
            " | Wind: " + wind + " km/h" +
            " | Visibility: " + visibility.toFixed(2) + " km" +
            " | Demo Risk: " + risk +
            " | Weather time: " + current.time +
            " (" + weatherData.timezone + ")";

    } catch (error) {

        status.textContent = "Error: " + error.message;

        console.error(error);

    } finally {

        button.disabled = false;

    }
}
// Smart Break Planner 2.0

function getBreakInterval() {

    if (latestWeatherRisk === "High") {
        return 30;
    }

    if (latestWeatherRisk === "Moderate") {
        return 60;
    }

    if (latestWeatherRisk === "Low") {
        return 120;
    }

    return null;
}

// 7. Cognito authentication (Authorization Code + PKCE)
const AWS_API = "https://yujf9g8o81.execute-api.ap-south-1.amazonaws.com/checkin";
const COGNITO_DOMAIN = "https://ap-south-16dqfbqqck.auth.ap-south-1.amazoncognito.com";
const CLIENT_ID = "7bndvobfba0q3ds3ik21gsahpr";
const REDIRECT = location.origin + location.pathname;
const base64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const randomValue = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const loginButton = document.getElementById("loginBtn");
const logoutButton = document.getElementById("logoutBtn");
const authStatus = document.getElementById("authStatus");
const authNotice = document.getElementById("authNotice");
function updateAuth() {
    const signedIn = !!sessionStorage.getItem("warmshiftAccessToken");
    if (loginButton) loginButton.classList.toggle("hidden", signedIn);
    if (logoutButton) logoutButton.classList.toggle("hidden", !signedIn);
    if (authStatus) {
        authStatus.textContent = signedIn ? "Signed in" : "";
        authStatus.classList.toggle("hidden", !signedIn);
    }
}
if (loginButton) {
    loginButton.onclick = async () => {
        const verifier = randomValue();
        const state = randomValue();
        sessionStorage.setItem("wsVerifier", verifier);
        sessionStorage.setItem("wsState", state);
        const challenge = base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
        location.href = COGNITO_DOMAIN + "/oauth2/authorize?" + new URLSearchParams({client_id: CLIENT_ID, response_type: "code", redirect_uri: REDIRECT, scope: "openid email", state, code_challenge: challenge, code_challenge_method: "S256"});
    };
}
if (logoutButton) {
    logoutButton.onclick = () => {
        sessionStorage.removeItem("warmshiftAccessToken");
        location.href = COGNITO_DOMAIN + "/logout?" + new URLSearchParams({client_id: CLIENT_ID, logout_uri: REDIRECT});
    };
}
async function finishLogin() {
    updateAuth();
    const params = new URLSearchParams(location.search);
    if (!params.has("code")) return;
    history.replaceState(null, "", REDIRECT);
    const verifier = sessionStorage.getItem("wsVerifier");
    const state = sessionStorage.getItem("wsState");
    sessionStorage.removeItem("wsVerifier");
    sessionStorage.removeItem("wsState");
    try {
        if (!verifier || !state || params.get("state") !== state) throw new Error("Start sign-in from the website again.");
        const response = await fetch(COGNITO_DOMAIN + "/oauth2/token", {method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: new URLSearchParams({grant_type: "authorization_code", client_id: CLIENT_ID, code: params.get("code"), redirect_uri: REDIRECT, code_verifier: verifier})});
        if (!response.ok) throw new Error("Token exchange failed: " + response.status);
        const tokens = await response.json();
        if (!tokens.access_token) throw new Error("Missing access token");
        sessionStorage.setItem("warmshiftAccessToken", tokens.access_token);
        if (authNotice) {
            authNotice.textContent = "";
            authNotice.classList.add("hidden");
        }
        updateAuth();
    } catch (error) {
        if (authNotice) {
            authNotice.textContent = error.message;
            authNotice.classList.remove("hidden");
        }
    }
}
finishLogin();
