const API_BASE = "http://localhost:8080/api";

const nationalId = localStorage.getItem("nationalId");

document.addEventListener("DOMContentLoaded", () => {
    if (!nationalId) {
        alert("Please login first.");
        window.location.href = "../login/index.html";
        return;
    }

    loadDate();
    loadFarmerProfile();
    loadLoanSummary();
    loadNotifications();
    loadProductionChart();
});

/* ===============================
   DATE
==================================*/
function loadDate() {
    const today = new Date();

    document.getElementById("dateLine").textContent =
        today.toLocaleDateString("en-KE", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
}

/* ===============================
   FARMER PROFILE
==================================*/
async function loadFarmerProfile() {

    try {

        const response = await fetch(`${API_BASE}/farmers/national/${nationalId}`);

        if (!response.ok) throw new Error("Unable to load farmer");

        const farmer = await response.json();

        document.getElementById("farmerName").textContent =
            `${farmer.firstName} ${farmer.lastName}`;

        document.getElementById("farmerId").textContent =
            "National ID: " + farmer.nationalId;

        document.getElementById("welcomeMessage").textContent =
            `Welcome, ${farmer.firstName}!`;

        document.getElementById("county").textContent =
            farmer.county;

        document.getElementById("farmingType").textContent =
            farmer.farmingType;

        document.getElementById("titleNumber").textContent =
            farmer.titleNumber;

        document.getElementById("registeredDate").textContent =
            new Date(farmer.createdAt).toLocaleDateString();

        document.getElementById("farmSize").textContent =
            farmer.landSize + " Acres";

    } catch (error) {

        console.error(error);

    }

}

/* ===============================
   LOAN SUMMARY
==================================*/
async function loadLoanSummary() {

    try {

        const response = await fetch(`${API_BASE}/loans/farmer/${nationalId}`);

        if (!response.ok) return;

        const loans = await response.json();

        let balance = 0;

        loans.forEach(loan => {

            if (loan.status === "ACTIVE") {
                balance += loan.remainingBalance;
            }

        });

        document.getElementById("loanBalance").textContent =
            "KES " + balance.toLocaleString();

    } catch (error) {

        console.error(error);

    }

}

/* ===============================
   NOTIFICATIONS
==================================*/
async function loadNotifications() {

    const container = document.getElementById("notificationsContainer");

    container.innerHTML = "";

    try {

        const response = await fetch(`${API_BASE}/notifications/farmer/${nationalId}`);

        if (!response.ok)
            throw new Error();

        const notifications = await response.json();

        if (notifications.length === 0) {

            container.innerHTML =
                "<p>No notifications available.</p>";

            return;
        }

        notifications.forEach(notification => {

            container.innerHTML += `

            <div class="notif-item">

                <div class="notif-dot"></div>

                <div>

                    <p>${notification.message}</p>

                    <span>${new Date(notification.createdAt).toLocaleDateString()}</span>

                </div>

            </div>

            `;

        });

    } catch {

        container.innerHTML =
            "<p>No notifications found.</p>";

    }

}

/* ===============================
   ACTIVE INPUTS
==================================*/
async function loadInputs() {

    try {

        const response =
            await fetch(`${API_BASE}/inputs/farmer/${nationalId}`);

        if (!response.ok) return;

        const inputs = await response.json();

        document.getElementById("activeInputs").textContent =
            inputs.length;

    } catch (error) {

        console.error(error);

    }

}

loadInputs();

/* ===============================
   WEATHER
==================================*/
async function loadWeather() {

    try {

        document.getElementById("weatherTemp").textContent = "24°C";

        document.getElementById("weatherCondition").textContent =
            "Sunny";

    } catch (error) {

        console.error(error);

    }

}

loadWeather();

/* ===============================
   CHART
==================================*/
function loadProductionChart() {

    const ctx = document.getElementById("dashChart");

    new Chart(ctx, {

        type: "bar",

        data: {

            labels: [
                "Maize",
                "Beans",
                "Potatoes",
                "Coffee"
            ],

            datasets: [{

                label: "Production",

                data: [
                    70,
                    55,
                    40,
                    90
                ]

            }]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {

                    display: false

                }

            }

        }

    });

}