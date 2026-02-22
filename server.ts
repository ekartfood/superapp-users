import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock Data
  let stats = {
    revenue: 15800,
    orders: 0,
    vendors: 5,
    clients: 2,
    activeDrivers: 85
  };

  let vendors = [
    { id: 'V001', name: 'Burger King', category: 'Food', status: 'Active', joined: '2024-01-15' },
    { id: 'V002', name: 'Pizza Hut', category: 'Food', status: 'Active', joined: '2024-01-20' },
    { id: 'V003', name: 'KFC', category: 'Food', status: 'Pending', joined: '2024-02-01' },
  ];

  let drivers = [
    { id: 'D001', name: 'Rahim Ali', vehicle: 'Bike', status: 'Online', rating: 4.8 },
    { id: 'D002', name: 'Karim Uddin', vehicle: 'Car', status: 'Offline', rating: 4.5 },
  ];

  let items = [
    { id: 'I001', name: 'Signature Burger', price: 450, vendor: 'Burger King', stock: 50 },
    { id: 'I002', name: 'Cheese Pizza', price: 850, vendor: 'Pizza Hut', stock: 30 },
  ];

  let banners = [
    { id: 'B001', title: '50% Off on All Burgers', imageUrl: 'https://picsum.photos/seed/banner1/200/100', isActive: true },
    { id: 'B002', title: 'Free Delivery Weekend', imageUrl: 'https://picsum.photos/seed/banner2/200/100', isActive: false },
  ];

  let users = [
    { id: 'U001', name: 'John Doe', email: 'john@example.com', role: 'Customer', status: 'Active' },
    { id: 'U002', name: 'Jane Smith', email: 'jane@example.com', role: 'Customer', status: 'Inactive' },
  ];

  let services = [
    { id: 'S001', name: 'Food Delivery', type: 'Delivery', status: 'Active' },
    { id: 'S002', name: 'Ride Sharing', type: 'Transport', status: 'Active' },
    { id: 'S003', name: 'Grocery', type: 'Delivery', status: 'Inactive' },
  ];

  // API Routes
  app.get("/api/admin/stats", (req, res) => res.json(stats));
  
  app.get("/api/admin/vendors", (req, res) => res.json(vendors));
  app.post("/api/admin/vendors", (req, res) => {
    const newVendor = { ...req.body, id: `V00${vendors.length + 1}`, joined: new Date().toISOString().split('T')[0] };
    vendors.push(newVendor);
    res.json(newVendor);
  });
  app.delete("/api/admin/vendors/:id", (req, res) => {
    const { id } = req.params;
    vendors = vendors.filter(v => v.id !== id);
    res.json({ success: true });
  });

  app.get("/api/admin/drivers", (req, res) => res.json(drivers));
  app.post("/api/admin/drivers", (req, res) => {
    const newDriver = { ...req.body, id: `D00${drivers.length + 1}`, rating: 5.0 };
    drivers.push(newDriver);
    res.json(newDriver);
  });
  app.delete("/api/admin/drivers/:id", (req, res) => {
    const { id } = req.params;
    drivers = drivers.filter(d => d.id !== id);
    res.json({ success: true });
  });
  
  app.get("/api/admin/items", (req, res) => res.json(items));
  app.post("/api/admin/items", (req, res) => {
    const newItem = { ...req.body, id: `I00${items.length + 1}` };
    items.push(newItem);
    res.json(newItem);
  });
  app.delete("/api/admin/items/:id", (req, res) => {
    const { id } = req.params;
    items = items.filter(i => i.id !== id);
    res.json({ success: true });
  });

  app.get("/api/admin/banners", (req, res) => res.json(banners));
  app.post("/api/admin/banners", (req, res) => {
    const newBanner = { ...req.body, id: `B00${banners.length + 1}` };
    banners.push(newBanner);
    res.json(newBanner);
  });
  app.delete("/api/admin/banners/:id", (req, res) => {
    const { id } = req.params;
    banners = banners.filter(b => b.id !== id);
    res.json({ success: true });
  });

  app.get("/api/admin/users", (req, res) => res.json(users));
  app.post("/api/admin/users", (req, res) => {
    const newUser = { ...req.body, id: `U00${users.length + 1}` };
    users.push(newUser);
    res.json(newUser);
  });
  app.delete("/api/admin/users/:id", (req, res) => {
    const { id } = req.params;
    users = users.filter(u => u.id !== id);
    res.json({ success: true });
  });

  app.get("/api/admin/services", (req, res) => res.json(services));
  app.post("/api/admin/services", (req, res) => {
    const newService = { ...req.body, id: `S00${services.length + 1}` };
    services.push(newService);
    res.json(newService);
  });
  app.delete("/api/admin/services/:id", (req, res) => {
    const { id } = req.params;
    services = services.filter(s => s.id !== id);
    res.json({ success: true });
  });

  app.get("/api/admin/recent-orders", (req, res) => {
    res.json([
      { id: 'ORD001', user: 'John Doe', service: 'GoFood', amount: 450, status: 'Completed', date: '2024-02-18' },
      { id: 'ORD002', user: 'Sarah K.', service: 'GoRide', amount: 120, status: 'In Progress', date: '2024-02-18' },
      { id: 'ORD003', user: 'Ahmed R.', service: 'GoFood', amount: 850, status: 'Pending', date: '2024-02-17' },
    ]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
