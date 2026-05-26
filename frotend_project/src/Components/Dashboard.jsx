import React, { useState, useEffect } from "react";
import Customers from "./Customers";
import Products from "./Products";
import Sales from "./Sales";
import Reports from "./Reports";
import Logout from "./Logout";

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Home");
  const [stats, setStats] = useState({ customers: 0, products: 0, sales: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const customers = await fetch("http://localhost:5000/api/customers", { credentials: "include" });
        const products = await fetch("http://localhost:5000/api/products", { credentials: "include" });
        const sales = await fetch("http://localhost:5000/api/sales", { credentials: "include" });
        const customersData = await customers.json();
        const productsData = await products.json();
        const salesData = await sales.json();
        setStats({
          customers: customersData.length,
          products: productsData.length,
          sales: salesData.length,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <nav className="bg-blue-600 text-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-4">
              <button onClick={() => setActivePage("Home")} className="px-4 py-3 hover:bg-blue-700 transition">Home</button>
              <button onClick={() => setActivePage("Customers")} className="px-4 py-3 hover:bg-blue-700 transition">Customers</button>
              <button onClick={() => setActivePage("Products")} className="px-4 py-3 hover:bg-blue-700 transition">Products</button>
              <button onClick={() => setActivePage("Sales")} className="px-4 py-3 hover:bg-blue-700 transition">Sales</button>
              <button onClick={() => setActivePage("Reports")} className="px-4 py-3 hover:bg-blue-700 transition">Reports</button>
            </div>
            <Logout onLogout={onLogout} />
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6">
        {activePage === "Home" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Welcome to Business Management System</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-500 text-white p-6 rounded-lg shadow">
                <h3 className="text-lg">Total Customers</h3>
                <p className="text-4xl font-bold">{stats.customers}</p>
              </div>
              <div className="bg-green-500 text-white p-6 rounded-lg shadow">
                <h3 className="text-lg">Total Products</h3>
                <p className="text-4xl font-bold">{stats.products}</p>
              </div>
              <div className="bg-yellow-500 text-white p-6 rounded-lg shadow">
                <h3 className="text-lg">Total Sales</h3>
                <p className="text-4xl font-bold">{stats.sales}</p>
              </div>
            </div>
          </div>
        )}
        {activePage === "Customers" && <Customers />}
        {activePage === "Products" && <Products />}
        {activePage === "Sales" && <Sales />}
        {activePage === "Reports" && <Reports />}
      </div>
    </div>
  );
}

export default Dashboard;