"use client";

import { useEffect, useRef, useState } from "react";
import React from "react";
import { useRouter } from "next/navigation";

const Hero = ({ targetRef }) => {
  const router = useRouter();
  const isLoggedIn = false; // Replace with actual auth state
  const [userRole, setUserRole] = useState(null); // Replace with actual user role ('owner' or 'society')

useEffect(() => {
    const user = sessionStorage.getItem("user");

    if (user) {
      const parsedUser = JSON.parse(user);
      if (parsedUser.data.role) {
        setUserRole(parsedUser.data.role);
        console.log("User role:", parsedUser.data.role);
      }
    }
  }, []);

  const handleScroll = () => {
    targetRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleContactClick = () => {
    if (!isLoggedIn) {
      router.push("/auth/daftar/owner");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-100 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-r from-orange-200/20 to-transparent"></div>

      <div className="container mx-auto px-6 lg:px-8 min-h-screen">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen py-20">
          {/* Left Column - Text Content */}
          <div className="space-y-8 lg:pr-8">
            <div className="space-y-6">
              <div className="inline-block">
                <span className="bg-orange-100 text-orange-800 px-4 py-2 rounded-full text-sm font-semibold">
                  🏠 Kost Terbaik di Kota
                </span>
              </div>

              <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                <span className="text-gray-900">Selamat Datang di</span>
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">
                  SenjaKost
                </span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
                Temukan tempat tinggal nyaman dan terjangkau dengan fasilitas
                terbaik. Lingkungan aman, suasana hangat seperti di rumah sendiri.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleScroll}
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
              >
                Lihat Daftar Kos
              </button>

              {(!isLoggedIn || userRole === "society") && (
                <button
                  onClick={handleContactClick}
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
                >
                  {!isLoggedIn ? "Daftar Sebagai Owner" : "Hubungi Kami"}
                </button>
              )}
              
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-6 pt-8">
              <div className="text-center">
                <div className="bg-white rounded-xl p-4 shadow-md">
                  <div className="text-2xl mb-2">🛏️</div>
                  <div className="text-sm font-semibold text-gray-700">
                    Kamar Nyaman
                  </div>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-xl p-4 shadow-md">
                  <div className="text-2xl mb-2">🔒</div>
                  <div className="text-sm font-semibold text-gray-700">
                    Aman & Terpercaya
                  </div>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-xl p-4 shadow-md">
                  <div className="text-2xl mb-2">💰</div>
                  <div className="text-sm font-semibold text-gray-700">
                    Harga Terjangkau
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Image */}
          <div className="relative lg:pl-8">
            <div className="relative">
              {/* Background decoration for image */}
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-400 to-amber-400 rounded-3xl opacity-20 blur-xl"></div>

              <div className="relative bg-white rounded-3xl p-6 shadow-2xl">
                <img
                  src="/hero1.png"
                  alt="Ilustrasi Kost Senja"
                  className="w-full h-auto rounded-2xl transform hover:scale-105 transition-transform duration-500"
                />

                {/* Floating badges */}
                <div className="absolute -top-4 -left-4 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                  ⭐ Rating 4.8
                </div>

                <div className="absolute -bottom-4 -right-4 bg-blue-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                  📍 Lokasi Strategis
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
