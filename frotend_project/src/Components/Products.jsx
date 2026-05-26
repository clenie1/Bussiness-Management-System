import React, { useState, useEffect } from "react";

function Products() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    product_code: "",
    product_name: "",
    category: "",
    price: "",
    quantity: "",
    supplier: "",
    added_date: "",
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/products", {
        credentials: "include",
      });
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        alert("Product added successfully!");
        setShowForm(false);
        setFormData({
          product_code: "",
          product_name: "",
          category: "",
          price: "",
          quantity: "",
          supplier: "",
          added_date: "",
        });
        fetchProducts();
      }
    } catch (error) {
      console.error("Error adding product:", error);
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Product Management</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition">
          + Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input type="number" placeholder="Product Code" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.product_code} onChange={(e) => setFormData({ ...formData, product_code: e.target.value })} required/>
            <input type="text" placeholder="Product Name" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.product_name} onChange={(e) => setFormData({ ...formData, product_name: e.target.value })} required/>
            <input type="text" placeholder="Category" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required/>
            <input type="number" step="0.01" placeholder="Price" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required/>
            <input type="number" placeholder="Quantity" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} required/>
            <input type="text" placeholder="Supplier" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.supplier} onChange={(e) => setFormData({ ...formData, supplier: e.target.value })} required/>
            <input type="date" className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={formData.added_date} onChange={(e) => setFormData({ ...formData, added_date: e.target.value })} required/>
            <button type="submit" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition col-span-2">
              Save Product
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Code</th>
              <th className="border p-2">Product Name</th>
              <th className="border p-2">Category</th>
              <th className="border p-2">Price</th>
              <th className="border p-2">Quantity</th>
              <th className="border p-2">Supplier</th>
              <th className="border p-2">Added Date</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.product_code}>
                <td className="border p-2">{product.product_code}</td>
                <td className="border p-2">{product.product_name}</td>
                <td className="border p-2">{product.category}</td>
                <td className="border p-2">${product.price}</td>
                <td className="border p-2">{product.quantity}</td>
                <td className="border p-2">{product.supplier}</td>
                <td className="border p-2">{new Date(product.added_date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;