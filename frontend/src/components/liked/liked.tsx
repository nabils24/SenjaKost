"use client";

import React, { useEffect, useState } from "react";

const Liked = () => {
  const tokenAdmin =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJhZG1pbiIsInVzZXIiOnsiaWQiOjEsIm5hbWUiOiJhZG1pbiIsImVtYWlsIjoiYWRtaW5AYWRtaW4uY29tIiwicGFzc3dvcmQiOiIkMmIkMTAkbHguNVBzVDlCbi45amlEQXBjRVRBZWxONnU0bVlXM0VoRzA3WXZYLm1oZ1oySjBKSUJ6WGEiLCJyb2xlIjoiYWRtaW4iLCJjcmVhdGVkQXQiOiIyMDI1LTAyLTA4VDEzOjQyOjMxLjAwMFoiLCJ1cGRhdGVkQXQiOiIyMDI1LTAyLTA4VDEzOjQyOjMxLjAwMFoifSwiaWF0IjoxNzM5MDIyMjkxfQ.1L6WXLQ8AN5j_rvwrXL_xHM09NKAAlV65StJgcC15xk";

  const [kost1, setKost1] = useState(null);
  const [kost2, setKost2] = useState(null);

  useEffect(() => {
    const fetchKost1 = async () => {
      try {
        const response = await fetch("http://localhost:3001/admin/kosts/1", {
          headers: {
            Authorization: "Bearer " + tokenAdmin,
          },
        });
        const data = await response.json();
        setKost1(data.data.kost);
      } catch (error) {
        console.error("Error fetching kost 1:", error);
      }
    };

    const fetchKost2 = async () => {
      try {
        const response = await fetch("http://localhost:3001/admin/kosts/2", {
          headers: {
            Authorization: "Bearer " + tokenAdmin,
          },
        });
        const data = await response.json();
        setKost2(data.data.kost);
      } catch (error) {
        console.error("Error fetching kost 2:", error);
      }
    };

    fetchKost1();
    fetchKost2();
  }, []);

  return (
    <div className="bg-gradient-to-b from-orange-50 via-yellow-100 to-orange-200 pb-12 pt-10">
      <h2 className="text-4xl font-bold text-center mb-10 text-orange-700 animate-pulse">
        🌇 Rekomendasi Kost Pilihan SenjaKost 🌇
      </h2>

      <div className="flex w-full flex-col justify-center gap-6 lg:flex-row px-6">
        {/* Kost 1 */}
        <div className="card bg-white w-96 shadow-lg hover:scale-105 transition-transform border border-orange-200 rounded-xl">
          <div className="card-body">
            {kost1 ? (
              <>
                <h2 className="card-title text-orange-700 font-bold text-lg">
                  {kost1.nama_kos} 🏠
                </h2>
                <p className="text-gray-600 text-sm">
                  {kost1.deskripsi || "Kost nyaman dengan fasilitas lengkap."}
                </p>
                <p className="mt-2 text-orange-600 font-semibold">
                  Rp {kost1.harga.toLocaleString()}/bulan
                </p>
                <p className="text-gray-500 text-sm">
                  Lokasi: {kost1.lokasi || "Kota Malang"}
                </p>
              </>
            ) : (
              <p>Memuat data kost...</p>
            )}
          </div>
          {kost1 && (
            <figure>
              <img
                src={kost1.image}
                alt={kost1.nama_kos}
                className="w-full h-60 object-cover rounded-b-xl"
              />
            </figure>
          )}
        </div>

        <div className="divider lg:divider-horizontal text-orange-500 font-bold">
          Atau
        </div>

        {/* Kost 2 */}
        <div className="card bg-white w-96 shadow-lg hover:scale-105 transition-transform border border-orange-200 rounded-xl">
          <div className="card-body">
            {kost2 ? (
              <>
                <h2 className="card-title text-orange-700 font-bold text-lg">
                  {kost2.nama_kos} 🏠
                </h2>
                <p className="text-gray-600 text-sm">
                  {kost2.deskripsi || "Lingkungan aman dan strategis dekat kampus."}
                </p>
                <p className="mt-2 text-orange-600 font-semibold">
                  Rp {kost2.harga.toLocaleString()}/bulan
                </p>
                <p className="text-gray-500 text-sm">
                  Lokasi: {kost2.lokasi || "Kota Malang"}
                </p>
              </>
            ) : (
              <p>Memuat data kost...</p>
            )}
          </div>
          {kost2 && (
            <figure>
              <img
                src={kost2.image}
                alt={kost2.nama_kos}
                className="w-full h-60 object-cover rounded-b-xl"
              />
            </figure>
          )}
        </div>
      </div>
    </div>
  );
};

export default Liked;
