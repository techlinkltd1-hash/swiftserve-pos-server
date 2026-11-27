/* SwiftServe POS — local server.
   Run:  npm install   (once)
         node server.js          (or double-click start.bat on Windows)
   Then open http://localhost:3000 on this computer, or
   http://<this computer's IP>:3000 on phones/tablets on the same Wi-Fi.
   Every device shares the same orders, sales, menu, stock and users,
   saved in data.json next to this file. No trial timer here — this is the
   owned version a restaurant runs after buying SwiftServe. */
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, "data.json");
app.use(express.json({ limit: "1mb" }));

/* Keep the data and server files out of the web root — data.json holds
   the (hashed) staff PINs, and nobody needs to read it over the network. */
app.get("/data.json", (req, res) => res.status(404).end());
app.get("/server.js", (req, res) => res.status(404).end());
app.use(express.static(__dirname));

const SEED = {"menu": [{"id": 1, "name": "Jollof Rice & Chicken", "cat": "Mains", "price": 4500, "station": "kitchen", "avail": true}, {"id": 2, "name": "Fried Rice & Turkey", "cat": "Mains", "price": 5000, "station": "kitchen", "avail": true}, {"id": 3, "name": "White Rice & Stew", "cat": "Mains", "price": 3800, "station": "kitchen", "avail": true}, {"id": 4, "name": "Pounded Yam & Egusi", "cat": "Mains", "price": 5500, "station": "kitchen", "avail": true}, {"id": 5, "name": "Amala & Ewedu", "cat": "Mains", "price": 4200, "station": "kitchen", "avail": true}, {"id": 6, "name": "Ofada Rice & Ayamase", "cat": "Mains", "price": 4800, "station": "kitchen", "avail": true}, {"id": 7, "name": "Goat Meat Pepper Soup", "cat": "Soups", "price": 3500, "station": "kitchen", "avail": true}, {"id": 8, "name": "Catfish Pepper Soup", "cat": "Soups", "price": 4000, "station": "kitchen", "avail": true}, {"id": 9, "name": "Ogbono Soup", "cat": "Soups", "price": 3000, "station": "kitchen", "avail": true}, {"id": 10, "name": "Vegetable Soup (Efo Riro)", "cat": "Soups", "price": 3200, "station": "kitchen", "avail": true}, {"id": 11, "name": "Okra Soup", "cat": "Soups", "price": 2800, "station": "kitchen", "avail": true}, {"id": 12, "name": "Grilled Chicken (Quarter)", "cat": "Grills", "price": 4500, "station": "kitchen", "avail": true}, {"id": 13, "name": "Suya Platter", "cat": "Grills", "price": 3800, "station": "kitchen", "avail": true}, {"id": 14, "name": "Grilled Tilapia (Whole)", "cat": "Grills", "price": 6500, "station": "kitchen", "avail": true}, {"id": 15, "name": "Fried Turkey", "cat": "Grills", "price": 4000, "station": "kitchen", "avail": true}, {"id": 16, "name": "Asun (Spicy Goat Meat)", "cat": "Grills", "price": 4200, "station": "kitchen", "avail": true}, {"id": 17, "name": "Fried Plantain", "cat": "Sides", "price": 1500, "station": "kitchen", "avail": true}, {"id": 18, "name": "French Fries", "cat": "Sides", "price": 1800, "station": "kitchen", "avail": true}, {"id": 19, "name": "Coleslaw", "cat": "Sides", "price": 800, "station": "kitchen", "avail": true}, {"id": 20, "name": "Moi Moi", "cat": "Sides", "price": 1200, "station": "kitchen", "avail": true}, {"id": 21, "name": "Puff Puff (6 pcs)", "cat": "Sides", "price": 1000, "station": "kitchen", "avail": true}, {"id": 22, "name": "Chapman", "cat": "Drinks", "price": 2000, "station": "bar", "avail": true}, {"id": 23, "name": "Fresh Orange Juice", "cat": "Drinks", "price": 1800, "station": "bar", "avail": true}, {"id": 24, "name": "Zobo Drink", "cat": "Drinks", "price": 1000, "station": "bar", "avail": true}, {"id": 25, "name": "Bottled Water (75cl)", "cat": "Drinks", "price": 500, "station": "bar", "avail": true}, {"id": 26, "name": "Soft Drink (50cl)", "cat": "Drinks", "price": 800, "station": "bar", "avail": true}, {"id": 27, "name": "Malt Drink", "cat": "Drinks", "price": 1200, "station": "bar", "avail": true}, {"id": 28, "name": "Fruit Salad", "cat": "Desserts", "price": 2000, "station": "kitchen", "avail": true}, {"id": 29, "name": "Ice Cream (2 scoops)", "cat": "Desserts", "price": 1500, "station": "kitchen", "avail": true}, {"id": 30, "name": "Chin Chin Bowl", "cat": "Desserts", "price": 1000, "station": "kitchen", "avail": true}, {"id": 31, "name": "Lager Beer (650ml)", "cat": "Drinks", "price": 1500, "station": "bar", "avail": true}, {"id": 32, "name": "Stout (650ml)", "cat": "Drinks", "price": 1800, "station": "bar", "avail": true}, {"id": 33, "name": "Red Wine (glass)", "cat": "Drinks", "price": 3500, "station": "bar", "avail": true}, {"id": 34, "name": "White Wine (glass)", "cat": "Drinks", "price": 3500, "station": "bar", "avail": true}, {"id": 35, "name": "Fruit Cocktail", "cat": "Drinks", "price": 2500, "station": "bar", "avail": true}, {"id": 36, "name": "Palm Wine (cup)", "cat": "Drinks", "price": 1200, "station": "bar", "avail": true}, {"id": 37, "name": "Energy Drink", "cat": "Drinks", "price": 1500, "station": "bar", "avail": true}, {"id": 38, "name": "Smirnoff Ice", "cat": "Drinks", "price": 2000, "station": "bar", "avail": true}, {"id": 39, "name": "Shisha (per session)", "cat": "Lounge", "price": 5000, "station": "lounge", "avail": true}, {"id": 40, "name": "Small Chops Platter", "cat": "Lounge", "price": 3000, "station": "lounge", "avail": true}, {"id": 41, "name": "Peppered Snail", "cat": "Lounge", "price": 4500, "station": "lounge", "avail": true}, {"id": 42, "name": "Lounge Mixed Grill Platter", "cat": "Lounge", "price": 8500, "station": "lounge", "avail": true}], "costs": {"1": 2100, "2": 2300, "3": 1700, "4": 2600, "5": 1900, "6": 2200, "7": 1600, "8": 1900, "9": 1300, "10": 1400, "11": 1200, "12": 2400, "13": 1900, "14": 3400, "15": 2100, "16": 2200, "17": 600, "18": 700, "19": 300, "20": 500, "21": 400, "22": 800, "23": 700, "24": 350, "25": 250, "26": 450, "27": 650, "28": 900, "29": 700, "30": 450, "31": 900, "32": 1100, "33": 2000, "34": 2000, "35": 1200, "36": 500, "37": 900, "38": 1200, "39": 2000, "40": 1500, "41": 2500, "42": 5000}, "stock": [{"id": "rice", "name": "Rice", "unit": "bag", "initial": 8, "unitCost": 68000, "lowAt": 2, "preUsed": 1.2}, {"id": "chicken", "name": "Chicken", "unit": "carton", "initial": 9, "unitCost": 36000, "lowAt": 3, "preUsed": 2}, {"id": "turkey", "name": "Turkey", "unit": "carton", "initial": 4, "unitCost": 44000, "lowAt": 1.5, "preUsed": 0.8}, {"id": "goat", "name": "Goat meat", "unit": "kg", "initial": 40, "unitCost": 6500, "lowAt": 10, "preUsed": 6}, {"id": "catfish", "name": "Catfish", "unit": "kg", "initial": 25, "unitCost": 3800, "lowAt": 8, "preUsed": 3}, {"id": "tilapia", "name": "Tilapia", "unit": "kg", "initial": 18, "unitCost": 4200, "lowAt": 6, "preUsed": 2.5}, {"id": "oil", "name": "Palm oil", "unit": "litre", "initial": 50, "unitCost": 1800, "lowAt": 12, "preUsed": 8}, {"id": "plantain", "name": "Plantain", "unit": "bunch", "initial": 30, "unitCost": 2500, "lowAt": 8, "preUsed": 5}, {"id": "soft", "name": "Soft drinks", "unit": "crate", "initial": 20, "unitCost": 4500, "lowAt": 5, "preUsed": 4}, {"id": "malt", "name": "Malt drinks", "unit": "crate", "initial": 3, "unitCost": 6500, "lowAt": 1, "preUsed": 1.9}, {"id": "oranges", "name": "Oranges", "unit": "crate", "initial": 2, "unitCost": 9000, "lowAt": 0.5, "preUsed": 0.5}, {"id": "zobo", "name": "Zobo leaves", "unit": "kg", "initial": 6, "unitCost": 3000, "lowAt": 1.5, "preUsed": 1}], "recipes": {"1": [["rice", 0.03], ["chicken", 0.06], ["oil", 0.15]], "2": [["rice", 0.03], ["turkey", 0.06], ["oil", 0.1]], "3": [["rice", 0.03], ["chicken", 0.02], ["oil", 0.2]], "4": [["oil", 0.15], ["goat", 0.05]], "5": [["oil", 0.15]], "6": [["rice", 0.03], ["oil", 0.2]], "7": [["goat", 0.4], ["oil", 0.1]], "8": [["catfish", 0.5], ["oil", 0.1]], "12": [["chicken", 0.1]], "13": [["goat", 0.15], ["oil", 0.05]], "14": [["tilapia", 0.8], ["oil", 0.1]], "15": [["turkey", 0.1]], "16": [["goat", 0.3], ["oil", 0.1]], "17": [["plantain", 0.15], ["oil", 0.1]], "22": [["oranges", 0.06]], "23": [["oranges", 0.4]], "24": [["zobo", 0.15]], "26": [["soft", 0.05]], "27": [["malt", 0.1]], "35": [["oranges", 0.06]], "40": [["oil", 0.1], ["chicken", 0.05]]}, "restocks": [{"date": "2026-11-22", "item": "soft", "qty": 10, "cost": 45000, "by": "Adaeze"}, {"date": "2026-11-24", "item": "chicken", "qty": 2, "cost": 72000, "by": "Adaeze"}, {"date": "2026-11-24", "item": "plantain", "qty": 8, "cost": 20000, "by": "Chidi"}, {"date": "2026-11-26", "item": "catfish", "qty": 10, "cost": 38000, "by": "Adaeze"}, {"date": "2026-11-27", "item": "plantain", "qty": 12, "cost": 30000, "by": "Chidi"}], "users": [{"name": "Adaeze", "role": "admin", "pin": "1234"}, {"name": "Chidi", "role": "manager", "pin": "2222"}, {"name": "Funke", "role": "kitchen", "pin": "3333"}, {"name": "Tunde", "role": "bar", "pin": "4444"}, {"name": "Blessing", "role": "lounge", "pin": "5555"}], "orders": [{"no": 116, "table": "Table 3", "server": "Funke", "time": "13:42", "status": "preparing", "lines": [{"id": 1, "name": "Jollof Rice & Chicken", "cat": "Mains", "price": 4500, "cost": 2100, "qty": 2}, {"id": 22, "name": "Chapman", "cat": "Drinks", "price": 2000, "cost": 800, "qty": 2}, {"id": 17, "name": "Fried Plantain", "cat": "Sides", "price": 1500, "cost": 600, "qty": 1}]}, {"no": 117, "table": "Table 5", "server": "Chidi", "time": "13:55", "status": "new", "lines": [{"id": 14, "name": "Grilled Tilapia (Whole)", "cat": "Grills", "price": 6500, "cost": 3400, "qty": 1}, {"id": 13, "name": "Suya Platter", "cat": "Grills", "price": 3800, "cost": 1900, "qty": 1}, {"id": 24, "name": "Zobo Drink", "cat": "Drinks", "price": 1000, "cost": 350, "qty": 2}]}], "sales": [{"no": 104, "table": "Table 2", "server": "Adaeze", "time": "09:15", "hour": 9, "method": "Cash", "discount": 0, "total": 9200, "lines": [{"id": 3, "name": "White Rice & Stew", "cat": "Mains", "price": 3800, "cost": 1700, "qty": 2}, {"id": 26, "name": "Soft Drink (50cl)", "cat": "Drinks", "price": 800, "cost": 450, "qty": 2}]}, {"no": 105, "table": "Table 6", "server": "Chidi", "time": "09:48", "hour": 9, "method": "Transfer", "discount": 0, "total": 7700, "lines": [{"id": 1, "name": "Jollof Rice & Chicken", "cat": "Mains", "price": 4500, "cost": 2100, "qty": 1}, {"id": 22, "name": "Chapman", "cat": "Drinks", "price": 2000, "cost": 800, "qty": 1}, {"id": 20, "name": "Moi Moi", "cat": "Sides", "price": 1200, "cost": 500, "qty": 1}]}, {"no": 106, "table": "Takeaway", "server": "Funke", "time": "10:20", "hour": 10, "method": "Card", "discount": 0, "total": 11800, "lines": [{"id": 13, "name": "Suya Platter", "cat": "Grills", "price": 3800, "cost": 1900, "qty": 2}, {"id": 18, "name": "French Fries", "cat": "Sides", "price": 1800, "cost": 700, "qty": 1}, {"id": 27, "name": "Malt Drink", "cat": "Drinks", "price": 1200, "cost": 650, "qty": 2}]}, {"no": 107, "table": "Table 1", "server": "Adaeze", "time": "10:57", "hour": 10, "method": "Cash", "discount": 5, "total": 13870, "lines": [{"id": 4, "name": "Pounded Yam & Egusi", "cat": "Mains", "price": 5500, "cost": 2600, "qty": 2}, {"id": 23, "name": "Fresh Orange Juice", "cat": "Drinks", "price": 1800, "cost": 700, "qty": 2}]}, {"no": 108, "table": "Table 4", "server": "Tunde", "time": "11:31", "hour": 11, "method": "Transfer", "discount": 0, "total": 9300, "lines": [{"id": 7, "name": "Goat Meat Pepper Soup", "cat": "Soups", "price": 3500, "cost": 1600, "qty": 1}, {"id": 3, "name": "White Rice & Stew", "cat": "Mains", "price": 3800, "cost": 1700, "qty": 1}, {"id": 24, "name": "Zobo Drink", "cat": "Drinks", "price": 1000, "cost": 350, "qty": 2}]}, {"no": 109, "table": "Table 7", "server": "Funke", "time": "12:05", "hour": 12, "method": "Card", "discount": 0, "total": 13500, "lines": [{"id": 14, "name": "Grilled Tilapia (Whole)", "cat": "Grills", "price": 6500, "cost": 3400, "qty": 1}, {"id": 17, "name": "Fried Plantain", "cat": "Sides", "price": 1500, "cost": 600, "qty": 2}, {"id": 22, "name": "Chapman", "cat": "Drinks", "price": 2000, "cost": 800, "qty": 2}]}, {"no": 110, "table": "Table 3", "server": "Chidi", "time": "12:22", "hour": 12, "method": "Cash", "discount": 10, "total": 16110, "lines": [{"id": 1, "name": "Jollof Rice & Chicken", "cat": "Mains", "price": 4500, "cost": 2100, "qty": 3}, {"id": 21, "name": "Puff Puff (6 pcs)", "cat": "Sides", "price": 1000, "cost": 400, "qty": 2}, {"id": 26, "name": "Soft Drink (50cl)", "cat": "Drinks", "price": 800, "cost": 450, "qty": 3}]}, {"no": 111, "table": "Table 8", "server": "Adaeze", "time": "12:40", "hour": 12, "method": "Transfer", "discount": 0, "total": 16300, "lines": [{"id": 2, "name": "Fried Rice & Turkey", "cat": "Mains", "price": 5000, "cost": 2300, "qty": 2}, {"id": 12, "name": "Grilled Chicken (Quarter)", "cat": "Grills", "price": 4500, "cost": 2400, "qty": 1}, {"id": 23, "name": "Fresh Orange Juice", "cat": "Drinks", "price": 1800, "cost": 700, "qty": 1}]}, {"no": 112, "table": "Takeaway", "server": "Tunde", "time": "13:02", "hour": 13, "method": "Card", "discount": 0, "total": 10200, "lines": [{"id": 6, "name": "Ofada Rice & Ayamase", "cat": "Mains", "price": 4800, "cost": 2200, "qty": 1}, {"id": 16, "name": "Asun (Spicy Goat Meat)", "cat": "Grills", "price": 4200, "cost": 2200, "qty": 1}, {"id": 27, "name": "Malt Drink", "cat": "Drinks", "price": 1200, "cost": 650, "qty": 1}]}, {"no": 113, "table": "Table 5", "server": "Funke", "time": "13:18", "hour": 13, "method": "Cash", "discount": 0, "total": 5800, "lines": [{"id": 8, "name": "Catfish Pepper Soup", "cat": "Soups", "price": 4000, "cost": 1900, "qty": 1}, {"id": 19, "name": "Coleslaw", "cat": "Sides", "price": 800, "cost": 300, "qty": 1}, {"id": 24, "name": "Zobo Drink", "cat": "Drinks", "price": 1000, "cost": 350, "qty": 1}]}, {"no": 114, "table": "Table 2", "server": "Chidi", "time": "13:33", "hour": 13, "method": "Transfer", "discount": 5, "total": 14820, "lines": [{"id": 5, "name": "Amala & Ewedu", "cat": "Mains", "price": 4200, "cost": 1900, "qty": 2}, {"id": 10, "name": "Vegetable Soup (Efo Riro)", "cat": "Soups", "price": 3200, "cost": 1400, "qty": 1}, {"id": 22, "name": "Chapman", "cat": "Drinks", "price": 2000, "cost": 800, "qty": 2}]}, {"no": 115, "table": "Table 6", "server": "Adaeze", "time": "13:50", "hour": 13, "method": "Cash", "discount": 0, "total": 12500, "lines": [{"id": 1, "name": "Jollof Rice & Chicken", "cat": "Mains", "price": 4500, "cost": 2100, "qty": 2}, {"id": 17, "name": "Fried Plantain", "cat": "Sides", "price": 1500, "cost": 600, "qty": 1}, {"id": 28, "name": "Fruit Salad", "cat": "Desserts", "price": 2000, "cost": 900, "qty": 1}]}], "orderSeq": 118, "nextMenuId": 43};

function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(pin), salt, 64).toString("hex");
  return salt + ":" + hash;
}
function verifyPin(pin, stored) {
  if (!stored || stored.indexOf(":") < 0) return false;
  const parts = stored.split(":");
  const test = crypto.scryptSync(String(pin), parts[0], 64).toString("hex");
  const a = Buffer.from(test, "hex"), b = Buffer.from(parts[1], "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function publicUser(u) { return { name: u.name, role: u.role }; }
function load() {
  try {
    const db = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    if (db && db.state) return db;
  } catch (e) { /* first run — seed below */ }
  const state = JSON.parse(JSON.stringify(SEED));
  state.users.forEach((u) => { if (u.pin) { u.pinHash = hashPin(u.pin); delete u.pin; } });
  const db = { rev: 1, state };
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
  return db;
}
let db = load();
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
const sessions = new Map(); // token -> { name, role } (cleared when the server restarts)

function requireAuth(req, res, next) {
  const token = req.headers["x-auth-token"] || (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const s = token && sessions.get(token);
  if (!s) return res.status(401).json({ error: "Sign in first" });
  req.user = s;
  next();
}
app.get("/api/health", (req, res) => res.json({ ok: true, app: "swiftserve-pos", rev: db.rev, orders: db.state.orders.length, sales: db.state.sales.length }));
app.get("/api/users-public", (req, res) => res.json({ users: db.state.users.map(publicUser) }));
app.post("/api/auth/login", (req, res) => {
  const body = req.body || {};
  const u = (db.state.users || []).find((x) => x.name === body.name);
  if (!u || !verifyPin(body.pin, u.pinHash)) return res.status(401).json({ error: "Wrong PIN for that name" });
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, { name: u.name, role: u.role });
  res.json({ token, user: publicUser(u) });
});
app.get("/api/state", requireAuth, (req, res) => {
  const state = JSON.parse(JSON.stringify(db.state));
  state.users = state.users.map(publicUser);
  res.json({ rev: db.rev, state });
});
app.post("/api/state", requireAuth, (req, res) => {
  const body = req.body || {};
  if (typeof body.rev === "number" && body.rev < db.rev)
    return res.status(409).json({ error: "Stale — reload the latest first", rev: db.rev });
  const st = body.state;
  if (!st || !Array.isArray(st.orders) || !Array.isArray(st.sales) || !Array.isArray(st.menu))
    return res.status(400).json({ error: "Bad state" });
  /* PINs: a plain pin in the incoming state means "set this PIN" — hash it
     and never store it plain. No (or an empty) pin means "keep the stored one". */
  const storedByName = {};
  (db.state.users || []).forEach((u) => { storedByName[u.name] = u; });
  st.users = (st.users || []).map((u) => {
    const out = { name: u.name, role: u.role };
    if (u.pin) out.pinHash = hashPin(u.pin);
    else if (storedByName[u.name] && storedByName[u.name].pinHash) out.pinHash = storedByName[u.name].pinHash;
    return out;
  });
  db.state = st;
  db.rev += 1;
  save();
  res.json({ rev: db.rev });
});
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.listen(PORT, () => console.log("SwiftServe POS server running on http://localhost:" + PORT + " — open that address on this computer, or http://<this computer's IP>:" + PORT + " on phones on the same Wi-Fi."));
