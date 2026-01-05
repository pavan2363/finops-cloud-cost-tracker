const express = require("express");
const app = express();
app.use(express.json());

// ------------------------------------
// Simulated Cloud Servers
// ------------------------------------
let servers = [
  { id: 1, name: "web-server-1", cpu: 0, costPerHour: 0.10, hours: 0, totalCost: 0, idleHours: 0, activeHours: 0, status: "running" },
  { id: 2, name: "db-server-1", cpu: 0, costPerHour: 0.25, hours: 0, totalCost: 0, idleHours: 0, activeHours: 0, status: "running" },
  { id: 3, name: "test-server-1", cpu: 0, costPerHour: 0.05, hours: 0, totalCost: 0, idleHours: 0, activeHours: 0, status: "running" }
];

// ------------------------------------
// 1️⃣ Update CPU usage every 5 seconds
// ------------------------------------
setInterval(() => {
  servers = servers.map(s => {
    if (s.status === "running") {
      s.cpu = Math.floor(Math.random() * 100);  // 0–99%
    }
    return s;
  });
}, 5000);

// ------------------------------------
// 2️⃣ Simulate billing
// (1 minute = 1 hour for learning)
// ------------------------------------
setInterval(() => {
  servers = servers.map(s => {
    if (s.status === "running") {

      // total running hours
      s.hours += 1;

      // cost increases
      s.totalCost += s.costPerHour;

      // idle condition
      if (s.cpu < 10) {
        s.idleHours += 1;
      } 
      else {
        s.activeHours += 1;
      }
    }
    return s;
  });
}, 60000); // 60,000ms = 1 minute

// ------------------------------------
// 3️⃣ Get all server details
// ------------------------------------
app.get("/servers", (req, res) => {
  res.json(servers);
});

// ------------------------------------
// 4️⃣ Get only idle servers
// ------------------------------------
app.get("/idle", (req, res) => {
  const idle = servers.filter(s => s.cpu < 10 && s.status === "running");
  res.json(idle);
});

// ------------------------------------
// 5️⃣ FinOps Cost Report
// ------------------------------------
app.get("/report", (req, res) => {

  let totalCost = 0;
  let idleCost = 0;

  const details = servers.map(s => {

    const serverIdleCost = s.idleHours * s.costPerHour;

    totalCost += s.totalCost;
    idleCost += serverIdleCost;

    return {
      name: s.name,
      hoursRunning: s.hours,
      idleHours: s.idleHours,
      activeHours: s.activeHours,
      idlePercent: s.hours > 0 ? ((s.idleHours / s.hours) * 100).toFixed(2) : "0.00",
      totalCost: s.totalCost.toFixed(2),
      idleCost: serverIdleCost.toFixed(2)
    };
  });

  res.json({
    totalCost: totalCost.toFixed(2),
    idleCost: idleCost.toFixed(2),
    activeCost: (totalCost - idleCost).toFixed(2),
    potentialSavings: idleCost.toFixed(2),
    serverBreakdown: details
  });

});

// ------------------------------------
// 6️⃣ Shutdown a server (simulation)
// ------------------------------------
app.post("/shutdown/:id", (req, res) => {
  const id = parseInt(req.params.id);

  servers = servers.map(s =>
    s.id === id
      ? { ...s, status: "stopped", cpu: 0 }
      : s
  );

  res.json({ message: "Server stopped", id });
});

// ------------------------------------
// Start Server
// ------------------------------------
app.listen(4000, () => console.log("FinOps Tracker running on port 4000"));
app.get("/metrics", (req, res) => {
  res.set("Content-Type", "text/plain");

  let output = "";

  servers.forEach(s => {
    output += `server_cpu{server="${s.name}"} ${s.cpu}\n`;
    output += `server_total_cost{server="${s.name}"} ${s.totalCost}\n`;
    output += `server_idle_hours{server="${s.name}"} ${s.idleHours}\n`;
    output += `server_active_hours{server="${s.name}"} ${s.activeHours}\n`;
  });

  res.send(output);
});
