"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navigasi/navbar";

export default function Daftar() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "owner", // defaultnya
    phone: "",
    profile_picture: null,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleChange = (e) => {
    if (e.target.name === "profile_picture") {
      setFormData({ ...formData, [e.target.name]: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("password", formData.password);
      formDataToSend.append("role", formData.role);
      formDataToSend.append("phone", formData.phone);
      if (formData.profile_picture) {
        formDataToSend.append("profile_picture", formData.profile_picture);
      }

      const response = await fetch("http://localhost:5000/user", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Pendaftaran berhasil! Silahkan Login Ulang Untuk Melanjutkan...");
        setTimeout(() => {
          router.push("/auth/masuk");
        }, 2000);
      } else {
        setMessage(data.message || "Terjadi kesalahan saat mendaftar.");
      }
    } catch (error) {
      console.error(error);
      setMessage("Gagal menghubungi server. Pastikan server backend aktif.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <Navbar />
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-orange-100 via-yellow-100 to-orange-200">
        <div className="max-w-md w-full p-6 bg-white shadow-lg rounded-2xl">
          <h2 className="text-3xl font-bold text-center mb-6 text-orange-600">
            🏡 Daftar Sebagai Owner Kost di SenjaKost
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-1">Nama Lengkap</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="input input-bordered w-full border-orange-300"
                placeholder="Masukkan nama kamu"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input input-bordered w-full border-orange-300"
                placeholder="Masukkan email kamu"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="input input-bordered w-full border-orange-300"
                placeholder="Masukkan password"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Nomor HP</label>
              <input
                type="number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="input input-bordered w-full border-orange-300"
                placeholder="Masukkan Nomor HP kamu"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Foto Profil</label>
              <input
                type="file"
                name="profile_picture"
                onChange={handleChange}
                accept="image/*"
                className="file-input file-input-bordered w-full border-orange-300"
              />
              <p className="text-xs text-gray-500 mt-1">Format: JPG, PNG, GIF (Max 5MB)</p>
            </div>
            {/* <div>
              <label className="block text-gray-700 mb-1">Daftar sebagai</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="select select-bordered w-full border-orange-300"
              >
                <option value="user">Penghuni Kost</option>
                <option value="owner">Pemilik Kost</option>
              </select>
            </div> */}

            <button
              type="submit"
              className="btn bg-orange-500 hover:bg-orange-600 text-white w-full"
              disabled={loading}
            >
              {loading ? "Mendaftar..." : "Daftar Sekarang"}
            </button>

            {message && (
              <p className="text-center text-sm mt-3 text-red-500">{message}</p>
            )}
          </form>

          <p className="text-center text-gray-600 text-sm mt-5">
            Sudah punya akun?{" "}
            <a
              href="/auth/masuk"
              className="text-orange-600 font-semibold hover:underline"
            >
              Masuk di sini
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
