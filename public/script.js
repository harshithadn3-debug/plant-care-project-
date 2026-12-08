// ======================================
// PLANT CARE REMINDER APPLICATION
// ======================================

// API URL
const API_URL = "/api/plants";

// HTML Elements
const plantName = document.getElementById("plantName");
const potSize = document.getElementById("potSize");
const waterDisplay = document.getElementById("waterDisplay");
const intervalDisplay = document.getElementById("intervalDisplay");
const plantList = document.getElementById("plantList");
const message = document.getElementById("message");
const addBtn = document.getElementById("addBtn");
const notificationBtn = document.getElementById("notificationBtn");

// ======================================
// PLANT WATERING INFORMATION
// ======================================

// These are illustrative estimates, not exact requirements.
// Actual watering depends on soil moisture and growing conditions.

const plantData = {
    "Money Plant": {
        water: 100,
        days: 5
    },

    "Tulsi": {
        water: 100,
        days: 3
    },

    "Aloe Vera": {
        water: 40,
        days: 14
    },

    "Snake Plant": {
        water: 40,
        days: 14
    },

    "Rose": {
        water: 150,
        days: 3
    },

    "Peace Lily": {
        water: 100,
        days: 4
    }
};

// Pot size calculation
const potMultiplier = {
    small: 0.5,
    medium: 1,
    large: 1.5
};

// ======================================
// AUTOMATIC WATER CALCULATOR
// ======================================

function calculateWater() {

    const selectedPlant = plantName.value;
    const selectedPot = potSize.value;

    const plant = plantData[selectedPlant];
    const multiplier = potMultiplier[selectedPot];

    if (!plant || !multiplier) {
        return 0;
    }

    const amount = Math.round(
        plant.water * multiplier
    );

    waterDisplay.textContent = amount + " ml";

    intervalDisplay.textContent =
        "Check soil in about " + plant.days + " days";

    return amount;
}

// Update water when plant changes
plantName.addEventListener("change", calculateWater);

// Update water when pot size changes
potSize.addEventListener("change", calculateWater);

// ======================================
// SHOW MESSAGE
// ======================================

function showMessage(text, success = true) {

    message.textContent = text;

    message.style.color = success ? "green" : "red";

}

// ======================================
// LOAD ALL PLANTS
// ======================================

async function loadPlants() {

    plantList.textContent = "Loading plants...";

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load plants");
        }

        const plants = await response.json();

        plantList.innerHTML = "";

        if (!Array.isArray(plants)) {
            throw new Error("Invalid plant data");
        }

        if (plants.length === 0) {

            plantList.textContent =
                "No plants added yet. Add your first plant! 🌱";

            return;
        }

        plants.forEach(plant => {

            const card = document.createElement("div");
            card.className = "plant-card";

            const title = document.createElement("h3");
            title.textContent = "🌿 " + plant.name;

            const water = document.createElement("p");
            water.textContent =
                "💧 Recommended water: " +
                plant.waterMl + " ml";

            const interval = document.createElement("p");
            interval.textContent =
                "📅 Check soil in about " +
                plant.intervalDays + " days";

            const status = document.createElement("p");

            if (plant.lastWatered) {

                status.textContent =
                    "Last watered: " +
                    new Date(plant.lastWatered)
                        .toLocaleString();

            } else {

                status.textContent = "Not watered yet";

            }

            // Mark as watered button
            const waterBtn = document.createElement("button");

            waterBtn.textContent = "💧 Mark as Watered";

            waterBtn.addEventListener("click", function () {
                markWatered(plant.id);
            });

            // Delete button
            const deleteBtn = document.createElement("button");

            deleteBtn.textContent = "🗑️ Delete";

            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", function () {
                deletePlant(plant.id);
            });

            card.appendChild(title);
            card.appendChild(water);
            card.appendChild(interval);
            card.appendChild(status);
            card.appendChild(waterBtn);
            card.appendChild(deleteBtn);

            plantList.appendChild(card);

        });

        checkWateringReminders(plants);

    } catch (error) {

        console.error("Loading error:", error);

        plantList.textContent =
            "Unable to load plants. Please check your server.";

    }

}

// ======================================
// ADD NEW PLANT
// ======================================

async function addPlant() {

    const name = plantName.value;

    const waterMl = calculateWater();

    const intervalDays = plantData[name].days;

    if (!name || waterMl <= 0) {

        showMessage("Please select a valid plant.", false);

        return;
    }

    addBtn.disabled = true;
    addBtn.textContent = "Adding...";

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                name: name,

                waterMl: waterMl,

                intervalDays: intervalDays

            })

        });

        if (!response.ok) {
            throw new Error("Plant could not be added");
        }

        showMessage(name + " added successfully! 🌱");

        await loadPlants();

    } catch (error) {

        console.error("Add error:", error);

        showMessage(error.message, false);

    } finally {

        addBtn.disabled = false;
        addBtn.textContent = "➕ Add Plant";

    }

}

// ======================================
// DELETE PLANT
// ======================================

async function deletePlant(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this plant?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(
            API_URL + "/" + encodeURIComponent(id),
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete plant");
        }

        showMessage("Plant deleted successfully! 🗑️");

        await loadPlants();

    } catch (error) {

        console.error("Delete error:", error);

        showMessage(error.message, false);

    }

}

// ======================================
// MARK PLANT AS WATERED
// ======================================

async function markWatered(id) {

    try {

        const response = await fetch(
            API_URL + "/" + encodeURIComponent(id) + "/water",
            {
                method: "PATCH"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update watering status");
        }

        showMessage("Plant watering updated! 💧");

        await loadPlants();

    } catch (error) {

        console.error("Watering error:", error);

        showMessage(error.message, false);

    }

}

// ======================================
// ENABLE NOTIFICATIONS
// ======================================

async function enableNotifications() {

    if (!("Notification" in window)) {

        showMessage(
            "Your browser does not support notifications.",
            false
        );

        return;
    }

    try {

        const permission =
            await Notification.requestPermission();

        if (permission === "granted") {

            showMessage("Notifications enabled successfully! 🔔");

            new Notification("Plant Care Reminder 🌱", {
                body: "You will receive watering reminders."
            });

        } else {

            showMessage(
                "Please allow notifications in browser settings.",
                false
            );

        }

    } catch (error) {

        console.error("Notification error:", error);

        showMessage("Unable to enable notifications.", false);

    }

}

// ======================================
// CHECK WATERING REMINDERS
// ======================================

function checkWateringReminders(plants) {

    if (!("Notification" in window)) {
        return;
    }

    if (Notification.permission !== "granted") {
        return;
    }

    const today = new Date();

    plants.forEach(plant => {

        if (!plant.lastWatered) {
            return;
        }

        const lastWatered = new Date(plant.lastWatered);

        const dueDate = new Date(lastWatered);

        dueDate.setDate(
            dueDate.getDate() + Number(plant.intervalDays)
        );

        if (today >= dueDate) {

            const reminderKey =
                "plant-reminder-" + plant.id + "-" +
                dueDate.toISOString().slice(0, 10);

            if (localStorage.getItem(reminderKey)) {
                return;
            }

            new Notification("Time to check your plant! 🌿", {

                body:
                    plant.name +
                    " may need watering. Check the soil before watering."

            });

            localStorage.setItem(reminderKey, "sent");

        }

    });

}

// ======================================
// BUTTON EVENTS
// ======================================

addBtn.addEventListener("click", addPlant);

notificationBtn.addEventListener(
    "click",
    enableNotifications
);

// ======================================
// AUTOMATIC WEBSITE START
// ======================================

calculateWater();

loadPlants();

// Check watering reminders periodically
setInterval(loadPlants, 60000);