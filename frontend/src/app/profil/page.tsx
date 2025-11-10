"use client";

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import Navbar from "@/components/Navigasi/navbar";
import Footer from "@/components/Footer/footer";

export default function PengaturanUser() {
    // State declarations
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [user, setUser] = useState(null);
    const [token, setToken] = useState("");
    const [imagePreview, setImagePreview] = useState(null);
    const [newProfilePicture, setNewProfilePicture] = useState(null);
    const fileInputRef = useRef(null);

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "",
    });

    // Ambil data user dari sessionStorage
    useEffect(() => {
        const storedUser = sessionStorage.getItem("user");
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser.data);
            setToken(parsedUser.token);
        }
    }, []);

    // Fetch user data berdasarkan uuid owner yang login
    useEffect(() => {
        if (!token || !user) return;

        const fetchUserData = async () => {
            try {
                const response = await fetch("http://localhost:5000/user", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const result = await response.json();

                if (result.status && result.data) {
                    // Filter user berdasarkan uuid owner yang login
                    const currentUserData = Array.isArray(result.data)
                        ? result.data.find((u) => u.id === user.id)
                        : result.data.id === user.id
                            ? result.data
                            : null;

                    if (currentUserData) {
                        setUserData(currentUserData);
                        setFormData({
                            name: currentUserData.name || "",
                            email: currentUserData.email || "",
                            password: "", // Password tetap kosong
                            role: currentUserData.role || "",
                        });

                        // Set image preview jika ada profile picture
                        if (currentUserData.profile_picture) {
                            setImagePreview(
                                `http://localhost:5000/profile_picture/${currentUserData.profile_picture}`
                            );
                        }
                    }
                }
            } catch (error) {
                console.error("Gagal mengambil data user:", error);
                alert("Gagal mengambil data user. Silakan coba lagi.");
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [token, user]);

    // Handle input change
    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData({ ...formData, [name]: value });
    };

    // Handle file change
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith("image/")) {
                alert("File harus berupa gambar!");
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert("Ukuran file maksimal 5MB!");
                return;
            }

            const previewUrl = URL.createObjectURL(file);
            setImagePreview(previewUrl);
            setNewProfilePicture(file);
        }
    };

    // Remove selected image
    const handleRemoveImage = () => {
        setImagePreview(
            userData?.profile_picture
                ? `http://localhost:5000/profile_picture/${userData.profile_picture}`
                : null
        );
        setNewProfilePicture(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Handle form submit
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!userData?.id) {
            alert("Data user tidak ditemukan!");
            return;
        }

        // Validation
        if (!formData.name || !formData.email) {
            alert("Nama dan email harus diisi!");
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            alert("Format email tidak valid!");
            return;
        }

        // Password validation (jika diisi)
        if (formData.password && formData.password.length < 6) {
            alert("Password minimal 6 karakter!");
            return;
        }

        // Confirmation
        if (
            !confirm(
                "Apakah Anda yakin ingin menyimpan perubahan data profil?"
            )
        ) {
            return;
        }

        setUpdating(true);

        try {
            const submitData = new FormData();
            submitData.append("name", formData.name);
            submitData.append("email", formData.email);
            submitData.append("role", formData.role); // Role tetap dikirim

            // Password hanya dikirim jika diisi
            if (formData.password) {
                submitData.append("password", formData.password);
            }

            // Profile picture hanya dikirim jika ada file baru
            if (newProfilePicture) {
                submitData.append("profile_picture", newProfilePicture);
            }

            const response = await axios.put(
                `http://localhost:5000/user/${userData.id}`,
                submitData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (response.data.status || response.status === 200) {
                alert("Profil berhasil diperbarui!");

                // Update userData dengan response baru
                if (response.data.data) {
                    setUserData(response.data.data);

                    // Update image preview dengan foto baru
                    if (response.data.data.profile_picture) {
                        setImagePreview(
                            `http://localhost:5000/profile_picture/${response.data.data.profile_picture}`
                        );
                    }
                }

                // Clear password field
                setFormData({ ...formData, password: "" });
                setNewProfilePicture(null);

                // Optional: Update sessionStorage jika perlu
                const storedUser = sessionStorage.getItem("user");
                if (storedUser) {
                    const parsedUser = JSON.parse(storedUser);
                    parsedUser.data = {
                        ...parsedUser.data,
                        name: formData.name,
                        email: formData.email,
                    };
                    sessionStorage.setItem("user", JSON.stringify(parsedUser));
                }
            } else {
                throw new Error(
                    response.data.message || "Gagal memperbarui profil"
                );
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            alert(
                error.response?.data?.message ||
                "Gagal memperbarui profil. Silakan coba lagi."
            );
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen bg-orange-50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-600"></div>
                </div>
                <Footer />
            </>
        );
    }

    if (!userData) {
        return (
            <>
                <div className="min-h-screen bg-orange-50 flex items-center justify-center">
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <p className="text-xl text-gray-600">
                            Data user tidak ditemukan
                        </p>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-orange-50 py-8">
                <div className="container mx-auto px-4 max-w-4xl">
                    {/* Header */}
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                        <h1 className="text-3xl font-bold text-orange-600 mb-2">
                            Pengaturan Profil 👤
                        </h1>
                        <p className="text-gray-600">
                            Kelola informasi profil dan akun Anda
                        </p>
                    </div>

                    {/* Main Form */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <form onSubmit={handleSubmit}>
                            <div className="grid md:grid-cols-3 gap-6">
                                {/* Left Column - Profile Picture */}
                                <div className="md:col-span-1">
                                    <div className="sticky top-6">
                                        <label className="block text-gray-700 font-semibold mb-3">
                                            Foto Profil
                                        </label>

                                        {/* Image Preview */}
                                        <div className="relative mb-4">
                                            <div className="w-full aspect-square rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                                                {imagePreview ? (
                                                    <img
                                                        src={imagePreview}
                                                        alt="Profile"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="text-center text-gray-400">
                                                        <svg
                                                            className="w-20 h-20 mx-auto mb-2"
                                                            fill="currentColor"
                                                            viewBox="0 0 20 20"
                                                        >
                                                            <path
                                                                fillRule="evenodd"
                                                                d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                                                clipRule="evenodd"
                                                            />
                                                        </svg>
                                                        <p className="text-sm">
                                                            Belum ada foto
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Upload Button */}
                                        <div className="space-y-2">
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                accept="image/png, image/jpeg, image/jpg"
                                                onChange={handleFileChange}
                                                className="hidden"
                                                id="profile-picture-input"
                                            />
                                            <label
                                                htmlFor="profile-picture-input"
                                                className="block w-full px-4 py-2 bg-orange-500 text-white text-center rounded-md hover:bg-orange-600 cursor-pointer transition-colors"
                                            >
                                                Upload Foto
                                            </label>

                                            {newProfilePicture && (
                                                <button
                                                    type="button"
                                                    onClick={handleRemoveImage}
                                                    className="w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
                                                >
                                                    Batal Upload
                                                </button>
                                            )}

                                            <p className="text-xs text-gray-500 text-center">
                                                Format: JPG, JPEG, PNG
                                                <br />
                                                Ukuran maksimal: 5MB
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column - Form Fields */}
                                <div className="md:col-span-2 space-y-4">
                                    {/* Name */}
                                    <div>
                                        <label className="block text-gray-700 font-semibold mb-2">
                                            Nama Lengkap *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            placeholder="Masukkan nama lengkap"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-gray-700 font-semibold mb-2">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            placeholder="contoh@email.com"
                                        />
                                    </div>

                                    {/* Password */}
                                    <div>
                                        <label className="block text-gray-700 font-semibold mb-2">
                                            Password Baru (Opsional)
                                        </label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            placeholder="Kosongkan jika tidak ingin mengubah password"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Minimal 6 karakter. Kosongkan jika
                                            tidak ingin mengubah password.
                                        </p>
                                    </div>

                                    {/* Role (Read Only) */}
                                    <div>
                                        <label className="block text-gray-700 font-semibold mb-2">
                                            Role
                                        </label>
                                        <input
                                            type="text"
                                            name="role"
                                            value={formData.role}
                                            disabled
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Role tidak dapat diubah
                                        </p>
                                    </div>

                                    {/* User Info (Read Only) */}
                                    <div className="p-4 bg-gray-50 rounded-md border border-gray-200">
                                        <h3 className="font-semibold text-gray-700 mb-2">
                                            Informasi Akun
                                        </h3>
                                        <div className="space-y-1 text-sm text-gray-600">
                                            <p>
                                                <span className="font-medium">
                                                    UUID:
                                                </span>{" "}
                                                {userData.uuid}
                                            </p>
                                            <p>
                                                <span className="font-medium">
                                                    Nomor Telepon:
                                                </span>{" "}
                                                {userData.phone || "-"}
                                            </p>
                                            <p>
                                                <span className="font-medium">
                                                    Dibuat pada:
                                                </span>{" "}
                                                {new Date(
                                                    userData.createdAt
                                                ).toLocaleDateString("id-ID", {
                                                    day: "2-digit",
                                                    month: "long",
                                                    year: "numeric",
                                                })}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Submit Buttons */}
                                    <div className="flex gap-3 pt-4">
                                        <button
                                            type="submit"
                                            disabled={updating}
                                            className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-md font-semibold hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                                        >
                                            {updating ? (
                                                <>
                                                    <svg
                                                        className="animate-spin h-5 w-5"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <circle
                                                            className="opacity-25"
                                                            cx="12"
                                                            cy="12"
                                                            r="10"
                                                            stroke="currentColor"
                                                            strokeWidth="4"
                                                        ></circle>
                                                        <path
                                                            className="opacity-75"
                                                            fill="currentColor"
                                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                        ></path>
                                                    </svg>
                                                    Menyimpan...
                                                </>
                                            ) : (
                                                <>
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="h-5 w-5"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                    >
                                                        <path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h5a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h5v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" />
                                                    </svg>
                                                    Simpan Perubahan
                                                </>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (
                                                    confirm(
                                                        "Batalkan perubahan?"
                                                    )
                                                ) {
                                                    // Reset form
                                                    setFormData({
                                                        name:
                                                            userData.name || "",
                                                        email:
                                                            userData.email || "",
                                                        password: "",
                                                        role: userData.role || "",
                                                    });
                                                    handleRemoveImage();
                                                }
                                            }}
                                            className="px-6 py-3 bg-gray-500 text-white rounded-md font-semibold hover:bg-gray-600 transition-colors"
                                        >
                                            Reset
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Info Box */}
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex gap-3">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 text-blue-600 flex-shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            <div className="text-sm text-blue-800">
                                <p className="font-semibold mb-1">
                                    Informasi Penting:
                                </p>
                                <ul className="list-disc list-inside space-y-1">
                                    <li>
                                        Password hanya diisi jika ingin mengubah
                                        password
                                    </li>
                                    <li>
                                        Foto profil bersifat opsional dan dapat
                                        dikosongkan
                                    </li>
                                    <li>
                                        Pastikan email yang digunakan masih
                                        aktif
                                    </li>
                                    <li>Role akun tidak dapat diubah sendiri</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
        </>
    );
}