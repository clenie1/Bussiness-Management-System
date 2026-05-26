import React, { useState, useEffect } from "react";

function Reports() {
  const [salesReport, setSalesReport] = useState([]);
  const [productSales, setProductSales] = useState([]);
  const [customerPurchases, setCustomerPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      
      const salesRes = await fetch("http://localhost:5000/api/reports/sales-summary", {
        credentials: "include"
      });
      const salesData = await salesRes.json();
      
      const productRes = await fetch("http://localhost:5000/api/reports/product-sales", {
        credentials: "include"
      });
      const productData = await productRes.json();
      
      const customerRes = await fetch("http://localhost:5000/api/reports/customer-purchases", {
        credentials: "include"
      });
      const customerData = await customerRes.json();
      
      setSalesReport(Array.isArray(salesData) ? salesData : []);
      setProductSales(Array.isArray(productData) ? productData : []);
      setCustomerPurchases(Array.isArray(customerData) ? customerData : []);
      setError("");
    } catch (error) {
      console.error("Error fetching reports:", error);
      setError("Failed to load reports. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const printSalesReport = () => {
    const totalSales = salesReport.reduce((sum, s) => sum + parseFloat(s.total_amount || 0), 0).toFixed(2);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Sales Summary Report</title>
          <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-white p-8">
          <div class="max-w-7xl mx-auto">
            <div class="text-center border-b-2 border-gray-300 pb-4 mb-6">
              <h1 class="text-3xl font-bold text-gray-800">Business Management System</h1>
              <h2 class="text-2xl font-semibold text-gray-600 mt-2">Sales Summary Report</h2>
              <p class="text-gray-500 mt-2">Generated on: ${new Date().toLocaleString()}</p>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full bg-white border border-gray-300">
                <thead>
                  <tr class="bg-green-600 text-white">
                    <th class="py-2 px-4 border">Sale ID</th>
                    <th class="py-2 px-4 border">Customer</th>
                    <th class="py-2 px-4 border">Product</th>
                    <th class="py-2 px-4 border">Quantity</th>
                    <th class="py-2 px-4 border">Total Amount</th>
                    <th class="py-2 px-4 border">Sale Date</th>
                    <th class="py-2 px-4 border">Payment Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${salesReport.map(sale => `
                    <tr>
                      <td class="py-2 px-4 border">${sale.sale_id}</td>
                      <td class="py-2 px-4 border">${sale.customer_name}</td>
                      <td class="py-2 px-4 border">${sale.product_name}</td>
                      <td class="py-2 px-4 border">${sale.quantity_sold}</td>
                      <td class="py-2 px-4 border">$${sale.total_amount}</td>
                      <td class="py-2 px-4 border">${new Date(sale.saledate).toLocaleDateString()}</td>
                      <td class="py-2 px-4 border">${sale.payment_status}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div class="mt-4 p-4 bg-gray-100 rounded-lg">
              <p class="text-xl font-bold">Total Sales: $${totalSales}</p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="text-xl text-gray-600">Loading reports...</div></div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Reports Dashboard</h1>
        <button onClick={fetchReports} className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition">
          Refresh Reports
        </button>
      </div>
      
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>}

      {/* Sales Summary */}
      <div className="bg-white rounded-lg shadow-md mb-8">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Sales Summary</h2>
            <button onClick={printSalesReport} className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg transition">
              Print Report
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-4 border-b text-left">Sale ID</th>
                  <th className="py-3 px-4 border-b text-left">Customer</th>
                  <th className="py-3 px-4 border-b text-left">Product</th>
                  <th className="py-3 px-4 border-b text-left">Quantity</th>
                  <th className="py-3 px-4 border-b text-left">Total Amount</th>
                  <th className="py-3 px-4 border-b text-left">Sale Date</th>
                  <th className="py-3 px-4 border-b text-left">Payment Status</th>
                </tr>
              </thead>
              <tbody>
                {salesReport.length > 0 ? salesReport.map((sale, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border-b">{sale.sale_id}</td>
                    <td className="py-2 px-4 border-b">{sale.customer_name}</td>
                    <td className="py-2 px-4 border-b">{sale.product_name}</td>
                    <td className="py-2 px-4 border-b">{sale.quantity_sold}</td>
                    <td className="py-2 px-4 border-b">${sale.total_amount}</td>
                    <td className="py-2 px-4 border-b">{new Date(sale.saledate).toLocaleDateString()}</td>
                    <td className="py-2 px-4 border-b">{sale.payment_status}</td>
                  </tr>
                )) : <tr><td colSpan="7" className="py-8 text-center text-gray-500">No sales records found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Product Sales Summary */}
      <div className="bg-white rounded-lg shadow-md mb-8">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Product Sales Summary</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-4 border-b text-left">Product Code</th>
                  <th className="py-3 px-4 border-b text-left">Product Name</th>
                  <th className="py-3 px-4 border-b text-left">Total Quantity Sold</th>
                  <th className="py-3 px-4 border-b text-left">Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {productSales.length > 0 ? productSales.map((product, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border-b">{product.product_code}</td>
                    <td className="py-2 px-4 border-b">{product.product_name}</td>
                    <td className="py-2 px-4 border-b">{product.total_quantity || 0}</td>
                    <td className="py-2 px-4 border-b">${product.total_revenue || 0}</td>
                  </tr>
                )) : <tr><td colSpan="4" className="py-8 text-center text-gray-500">No product sales data found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Customer Purchases Summary */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Customer Purchase Summary</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-4 border-b text-left">Customer ID</th>
                  <th className="py-3 px-4 border-b text-left">Customer Name</th>
                  <th className="py-3 px-4 border-b text-left">Total Purchases</th>
                  <th className="py-3 px-4 border-b text-left">Total Spent</th>
                </tr>
              </thead>
              <tbody>
                {customerPurchases.length > 0 ? customerPurchases.map((customer, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border-b">{customer.customer_id}</td>
                    <td className="py-2 px-4 border-b">{customer.customer_name}</td>
                    <td className="py-2 px-4 border-b">{customer.total_purchases || 0}</td>
                    <td className="py-2 px-4 border-b">${customer.total_spent || 0}</td>
                  </tr>
                )) : <tr><td colSpan="4" className="py-8 text-center text-gray-500">No customer purchase data found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;