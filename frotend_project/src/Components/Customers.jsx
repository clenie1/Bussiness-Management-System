// Customers.jsx
import React, { useState, useEffect } from "react";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    gender: "",
    telephone: "",
    address: "",
    registration_date: "",
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/customers", {
        credentials: "include",
      });
      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching customers:", error);
      setCustomers([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        alert("Customer added successfully!");
        setShowForm(false);
        setFormData({
          firstname: "",
          lastname: "",
          gender: "",
          telephone: "",
          address: "",
          registration_date: "",
        });
        fetchCustomers();
      }
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Error adding customer. Please try again.");
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Customer Management</h1>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
        >
          + Add Customer
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input 
              type="text" 
              placeholder="First Name" 
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.firstname} 
              onChange={(e) => setFormData({ ...formData, firstname: e.target.value })} 
              required
            />
            <input 
              type="text" 
              placeholder="Last Name" 
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.lastname} 
              onChange={(e) => setFormData({ ...formData, lastname: e.target.value })} 
              required
            />
            <select 
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.gender} 
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })} 
              required
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input 
              type="tel" 
              placeholder="Telephone" 
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.telephone} 
              onChange={(e) => setFormData({ ...formData, telephone: e.target.value })} 
              required
            />
            <textarea 
              placeholder="Address" 
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 md:col-span-2" 
              rows="2"
              value={formData.address} 
              onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
              required
            />
            <input 
              type="date" 
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.registration_date} 
              onChange={(e) => setFormData({ ...formData, registration_date: e.target.value })} 
              required
            />
            <button 
              type="submit" 
              className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition col-span-2"
            >
              Save Customer
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">ID</th>
              <th className="border p-2">First Name</th>
              <th className="border p-2">Last Name</th>
              <th className="border p-2">Gender</th>
              <th className="border p-2">Telephone</th>
              <th className="border p-2">Address</th>
              <th className="border p-2">Registration Date</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan="7" className="border p-4 text-center text-gray-500">
                  No customers found. Click "Add Customer" to add your first customer.
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr key={customer.customer_id}>
                  <td className="border p-2 text-center">{customer.customer_id}</td>
                  <td className="border p-2">{customer.firstname}</td>
                  <td className="border p-2">{customer.lastname}</td>
                  <td className="border p-2">{customer.gender}</td>
                  <td className="border p-2">{customer.telephone}</td>
                  <td className="border p-2">{customer.address}</td>
                  <td className="border p-2">
                    {customer.registration_date 
                      ? new Date(customer.registration_date).toLocaleDateString() 
                      : "N/A"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Customers;