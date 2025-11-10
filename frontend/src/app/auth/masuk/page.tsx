"use client";

import { useState } from "react";
import { useRouter } from 'next/navigation';
import Navbar from "@/components/Navigasi/navbar";


export default function LoginKos() {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const router = useRouter();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await fetch("http://localhost:5000/user/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                sessionStorage.setItem("user", JSON.stringify(data));
                setMessage("Login berhasil!");

                // Cek role user (pemilik kos atau penyewa)
                if (data.data?.role === "owner") {
                    setTimeout(() => {
                        alert("Anda akan diarahkan ke halaman Owner.");
                        router.push("http://localhost:3000/owner");
                    }, 1500);
                } else if (data.data?.role === "society") {
                    setTimeout(() => {
                        router.push("http://localhost:3000");
                    }, 1500);
                }
            } else {
                setMessage(data.message || "Email atau password salah");
            }
        } catch (error) {
            setMessage("Gagal menghubungi server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main>
            <Navbar />
            <div className="flex justify-center items-center h-screen bg-orange-200">
                <div className="max-w-md w-full p-6 bg-white shadow-lg rounded-xl">
                    <h2 className="text-2xl font-bold text-center mb-4 text-orange-600">
                        Masuk ke Akun SenjaKost
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <label className="block">
                            <span className="text-gray-700">Email</span>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="input input-bordered w-full"
                                placeholder="Masukkan email kamu"
                                required
                            />
                        </label>

                        <label className="block">
                            <span className="text-gray-700">Password</span>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="input input-bordered w-full"
                                placeholder="Masukkan password"
                                required
                            />
                        </label>

                        <button
                            type="submit"
                            className="btn bg-orange-400 hover:bg-orange-600 w-full text-white font-semibold"
                            disabled={loading}
                        >
                            {loading ? "Memproses..." : "Masuk"}
                        </button>

                        {message && (
                            <p className="text-center text-sm mt-2 text-red-500">
                                {message}
                            </p>
                        )}
                    </form>
                </div>
            </div>
        </main>
    );
}
