import React, { useState, useEffect } from "react";

function Sales() {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: "",
    product_code: "",
    quantity_sold: "",
    unitprice: "",
    total_amount: "",
    saledate: "",
    payment_status: "Pending",
  });

  useEffect(() => {
    fetchSales();
    fetchCustomersAndProducts();
  }, []);

  const fetchSales = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/sales", {
        credentials: "include",
      });
      const data = await response.json();
      setSales(data);
    } catch (error) {
      console.error("Error fetching sales:", error);
    }
  };

  const fetchCustomersAndProducts = async () => {
    try {
      const [customersRes, productsRes] = await Promise.all([
        fetch("http://localhost:5000/api/customers/list", { credentials: "include" }),
        fetch("http://localhost:5000/api/products/list", { credentials: "include" }),
      ]);
      setCustomers(await customersRes.json());
      setProducts(await productsRes.json());
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const calculateTotal = (quantity, price) => {
    return (parseFloat(quantity) * parseFloat(price)).toFixed(2);
  };

  const handleQuantityOrPriceChange = (field, value) => {
    const newFormData = { ...formData, [field]: value };
    if (newFormData.quantity_sold && newFormData.unitprice) {
      newFormData.total_amount = calculateTotal(newFormData.quantity_sold, newFormData.unitprice);
    }
    setFormData(newFormData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        alert("Sale recorded successfully!");
        setShowForm(false);
        setFormData({
          customer_id: "",
          product_code: "",
          quantity_sold: "",
          unitprice: "",
          total_amount: "",
          saledate: "",
          payment_status: "Pending",
        });
        fetchSales();
      }
    } catch (error) {
      console.error("Error recording sale:", error);
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Sales Management</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition">
          + New Sale
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.customer_id} onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })} required>
              <option value="">Select Customer</option>
              {customers.map((c) => (
                <option key={c.customer_id} value={c.customer_id}>
                  {c.firstname} {c.lastname}
                </option>
              ))}
            </select>
            <select className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.product_code} onChange={(e) => setFormData({ ...formData, product_code: e.target.value })} required>
              <option value="">Select Product</option>
              {products.map((p) => (
                <option key={p.product_code} value={p.product_code}>
                  {p.product_name} - ${p.price}
                </option>
              ))}
            </select>
            <input type="number" step="0.01" placeholder="Quantity Sold" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.quantity_sold} onChange={(e) => handleQuantityOrPriceChange("quantity_sold", e.target.value)} required/>
            <input type="number" step="0.01" placeholder="Unit Price" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.unitprice} onChange={(e) => handleQuantityOrPriceChange("unitprice", e.target.value)} required/>
            <input type="text" placeholder="Total Amount" className="p-2 border rounded bg-gray-200" value={formData.total_amount} readOnly/>
            <input type="date" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.saledate} onChange={(e) => setFormData({ ...formData, saledate: e.target.value })} required/>
            <select className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.payment_status} onChange={(e) => setFormData({ ...formData, payment_status: e.target.value })}>
              <option>Pending</option>
              <option>Paid</option>
              <option>Partial</option>
              <option>Overdue</option>
            </select>
            <button type="submit" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition col-span-2">
              Record Sale
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Sale ID</th>
              <th className="border p-2">Customer</th>
              <th className="border p-2">Product</th>
              <th className="border p-2">Quantity</th>
              <th className="border p-2">Unit Price</th>
              <th className="border p-2">Total Amount</th>
              <th className="border p-2">Sale Date</th>
              <th className="border p-2">Payment Status</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.sale_id}>
                <td className="border p-2">{sale.sale_id}</td>
                <td className="border p-2">{sale.customer_name}</td>
                <td className="border p-2">{sale.product_name}</td>
                <td className="border p-2">{sale.quantity_sold}</td>
                <td className="border p-2">${sale.unitprice}</td>
                <td className="border p-2">${sale.total_amount}</td>
                <td className="border p-2">{new Date(sale.saledate).toLocaleDateString()}</td>
                <td className="border p-2">
                  <span className={`px-2 py-1 rounded text-xs font-semibold inline-block
                    ${sale.payment_status === "Paid" ? "bg-green-100 text-green-800" : 
                      sale.payment_status === "Pending" ? "bg-yellow-100 text-yellow-800" : 
                      sale.payment_status === "Partial" ? "bg-blue-100 text-blue-800" : 
                      "bg-red-100 text-red-800"}`}>
                    {sale.payment_status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Sales;