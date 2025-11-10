

import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [menuCount, setMenuCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulasi pemanggilan API untuk mendapatkan data dashboard
    const fetchDashboardData = async () => {
      try {
        // Fetch data from the kos API
        const response = await fetch("http://localhost:5000/kos");
        const data = await response.json();

        // Assuming the response data has a length that represents the number of kos
        setMenuCount(data.length); // Adjust based on the API response structure

        // Simulating other data for the sake of the example
        setOrderCount(10); // Replace with actual fetching if needed
        
        setMonthlyTotal(10000); // Replace with actual fetching if needed
      } catch (error) {
        console.error("Error fetching data:", error);
        // Handle error, maybe set loading to false or show an error message
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-orange-50">
        <p className="text-xl font-semibold text-orange-600">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 p-6">
      <h1 className="text-4xl font-bold text-center text-orange-600 mb-8">
        Selamat Datang di Dashboard 🎉
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card Jumlah Kost */}
        <div className="bg-white shadow-lg rounded-lg p-6 border-l-4 border-orange-500">
          <h2 className="text-2xl font-bold text-orange-600 mb-2">
            Jumlah Kost 😋
          </h2>
          <p className="text-3xl font-semibold text-gray-800">{menuCount}</p>
        </div>

        {/* Card Jumlah Pesanan */}
        <div className="bg-white shadow-lg rounded-lg p-6 border-l-4 border-orange-500">
          <h2 className="text-2xl font-bold text-orange-600 mb-2">
            Jumlah Pesanan 🚀
          </h2>
          <p className="text-3xl font-semibold text-gray-800">{orderCount}</p>
        </div>

        {/* Card Total Bulan Ini */}
        <div className="bg-white shadow-lg rounded-lg p-6 border-l-4 border-orange-500">
          <h2 className="text-2xl font-bold text-orange-600 mb-2">
            Total Bulan Ini 💰
          </h2>
          <p className="text-3xl font-semibold text-gray-800">
            Rp {monthlyTotal.toLocaleString("id-ID")}
          </p>
        </div>
      </div>
    </div>
  );
}
