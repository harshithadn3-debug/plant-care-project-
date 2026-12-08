const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const dataFile = path.join(__dirname, "data", "plants.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function getPlants() {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function savePlants(plants) {
    fs.writeFileSync(dataFile, JSON.stringify(plants, null, 2));
}

// Get all plants
app.get("/api/plants", (req, res) => {
    res.json(getPlants());
});

// Add a plant
app.post("/api/plants", (req, res) => {
    const { name, waterMl, intervalDays } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({ message: "Plant name is required" });
    }

    const plants = getPlants();

    const plant = {
        id: Date.now().toString(),
        name: name.trim(),
        waterMl: Number(waterMl) || 200,
        intervalDays: Number(intervalDays) || 3,
        lastWatered: null
    };

    plants.push(plant);
    savePlants(plants);

    res.status(201).json(plant);
});

// Delete a plant
app.delete("/api/plants/:id", (req, res) => {
    const plants = getPlants();
    const updatedPlants = plants.filter(
        plant => plant.id !== req.params.id
    );

    if (plants.length === updatedPlants.length) {
        return res.status(404).json({ message: "Plant not found" });
    }

    savePlants(updatedPlants);
    res.json({ message: "Plant deleted successfully" });
});

// Mark plant as watered
app.patch("/api/plants/:id/water", (req, res) => {
    const plants = getPlants();
    const plant = plants.find(p => p.id === req.params.id);

    if (!plant) {
        return res.status(404).json({ message: "Plant not found" });
    }

    plant.lastWatered = new Date().toISOString();
    savePlants(plants);

    res.json(plant);
});

// Start server
app.listen(PORT, () => {
    console.log(`Plant Care Website running at http://localhost:${PORT}`);
});