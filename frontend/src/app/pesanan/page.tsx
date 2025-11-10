"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Calendar, User, Home, CreditCard, Check, Star, Heart, MapPin, Users, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navigasi/navbar";
import Footer from "@/components/Footer/footer";

// Komponen Modal Booking
const KostBookingModal = ({ selectedKost, onClose }) => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [kostDetails, setKostDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // State untuk step 2
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedStartDate, setSelectedStartDate] = useState("");
  const [selectedEndDate, setSelectedEndDate] = useState("");
  const [durationMonths, setDurationMonths] = useState(1);

  // State untuk step 3 - Metode Pembayaran
  const [paymentMethod, setPaymentMethod] = useState("");

  // State untuk step 4
  const [totalPayment, setTotalPayment] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      console.log("Stored user found:", parsedUser);
      setUser(parsedUser.data);
      setToken(parsedUser.token);
      console.log("User and token set:", parsedUser.data.user, parsedUser.token);

    }
  }, []);

  useEffect(() => {
    if (selectedKost) {
      fetchKostDetails();
    }
  }, [selectedKost]);

  const fetchKostDetails = async () => {
    try {
      const response = await fetch(`http://localhost:5000/kos/${selectedKost.id}`);
      const result = await response.json();
      if (result.status && result.data) {
        setKostDetails(result.data);
      } else {
        setKostDetails(selectedKost);
      }
    } catch (error) {
      console.error("Gagal mengambil detail kost:", error);
      setKostDetails(selectedKost);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableDates = async () => {
    try {
      const response = await fetch(`http://localhost:5000/booking-calender/${selectedKost.id}`);
      const result = await response.json();
      if (result.status && result.data) {
        setAvailableDates(result.data);
      }
    } catch (error) {
      console.error("Gagal mengambil kalender booking:", error);
    }
  };

  useEffect(() => {
    if (currentStep === 2 && selectedKost) {
      fetchAvailableDates();
    }
  }, [currentStep, selectedKost]);

  useEffect(() => {
    if (selectedStartDate && durationMonths > 0 && kostDetails) {
      const start = new Date(selectedStartDate);
      const end = new Date(start);
      end.setMonth(end.getMonth() + durationMonths);
      setSelectedEndDate(end.toISOString().split('T')[0]);
      setTotalPayment(kostDetails.pricePerMonth * durationMonths);
    }
  }, [selectedStartDate, durationMonths, kostDetails]);

  const handleNextImage = () => {
    if (kostDetails?.images) {
      setCurrentImageIndex((prev) =>
        prev === kostDetails.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const handlePrevImage = () => {
    if (kostDetails?.images) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? kostDetails.images.length - 1 : prev - 1
      );
    }
  };

  const handleSubmitBooking = async () => {
    if (!user || !token) {
      alert("Silakan login terlebih dahulu");
      return;
    }

    if (user.role !== "society") {
      alert("Hanya pengguna dengan role 'society' yang dapat melakukan booking");
      return;
    }

    setBookingLoading(true);

    const bookingData = {
      kosId: selectedKost.id,
      payment: paymentMethod,
      status: "pending",
      startDate: selectedStartDate,
      endDate: selectedEndDate,
      durationMonths: durationMonths
    };

    try {
      const response = await fetch("http://localhost:5000/books", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bookingData),
      });

      const result = await response.json();
      if (result.status) {
        alert("Pemesanan berhasil! Silakan tunggu konfirmasi dari pihak KOS!");
        onClose();
        router.push("/pemesanan");
      } else {
        alert(result.message || "Gagal melakukan pemesanan.");
      }
    } catch (error) {
      console.error("Error booking:", error);
      alert("Terjadi kesalahan saat melakukan booking.");
    } finally {
      setBookingLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Login Diperlukan</h3>
          <p className="text-gray-600 mb-6">Silakan login terlebih dahulu untuk melakukan pemesanan.</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
            >
              Tutup
            </button>
            <button
              onClick={() => router.push("/login")}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
            >
              Login Sekarang
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== "society") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Akses Ditolak</h3>
          <p className="text-gray-600 mb-6">Hanya pengguna dengan role 'society' yang dapat melakukan pemesanan kost.</p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-500"></div>
      </div>
    );
  }

  const totalSteps = 4;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-t-2xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Pemesanan Kost</h2>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Progress Steps - Centered */}
          <div className="flex justify-center items-center mb-4">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`flex items-center justify-center w-12 h-12 rounded-full ${currentStep >= step ? "bg-white text-orange-500" : "bg-orange-400 text-white"
                    } font-bold text-lg shadow-lg transition-all`}>
                    {currentStep > step ? <Check size={24} /> : step}
                  </div>
                </div>
                {step < totalSteps && (
                  <div className={`h-1 w-16 mx-2 ${currentStep > step ? "bg-white" : "bg-orange-400"
                    } transition-all`}></div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-16 text-xs mt-3">
            <span className="text-center w-16">Detail</span>
            <span className="text-center w-16">Tanggal</span>
            <span className="text-center w-16">Metode</span>
            <span className="text-center w-16">Konfirmasi</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[calc(100vh-300px)] overflow-y-auto">
          {/* STEP 1: Detail Kost & Profil */}
          {currentStep === 1 && kostDetails && (
            <div className="space-y-6">
              {/* Image Slider */}
              <div className="relative rounded-xl overflow-hidden bg-gray-100 shadow-lg">
                {kostDetails.images && kostDetails.images.length > 0 ? (
                  <>
                    <img
                      src={`http://localhost:5000/kos_picture/${kostDetails.images[currentImageIndex]?.file}`}
                      alt={kostDetails.name}
                      className="w-full h-80 object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/default_image_senjakost.png";
                      }}
                    />
                    {kostDetails.images.length > 1 && (
                      <>
                        <button
                          onClick={handlePrevImage}
                          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-3 shadow-lg transition-all"
                        >
                          <ChevronLeft size={24} className="text-gray-700" />
                        </button>
                        <button
                          onClick={handleNextImage}
                          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-3 shadow-lg transition-all"
                        >
                          <ChevronRight size={24} className="text-gray-700" />
                        </button>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-black bg-opacity-30 px-3 py-2 rounded-full">
                          {kostDetails.images.map((_, index) => (
                            <div
                              key={index}
                              className={`h-2 rounded-full transition-all ${index === currentImageIndex ? "bg-white w-6" : "bg-white bg-opacity-50 w-2"
                                }`}
                            ></div>
                          ))}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <img
                    src="/default_image_senjakost.png"
                    alt="Default"
                    className="w-full h-80 object-cover"
                  />
                )}
              </div>

              {/* Kost Details */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 shadow-md">
                <div className="flex items-start gap-3 mb-4">
                  <Home className="text-orange-600 mt-1" size={28} />
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{kostDetails.name}</h3>
                    <p className="text-gray-600 flex items-center gap-2">
                      <MapPin size={16} /> {kostDetails.address}
                    </p>
                    <p className="text-gray-600 mt-1 flex items-center gap-2">
                      <Users size={16} />
                      Gender: <span className="font-medium">{kostDetails.gender === "male" ? "Laki-laki" : kostDetails.gender === "female" ? "Perempuan" : "Campuran"}</span>
                    </p>
                    {kostDetails.description && (
                      <p className="text-gray-600 mt-3 leading-relaxed">{kostDetails.description}</p>
                    )}
                  </div>
                </div>

                {/* Facilities Section */}
                {kostDetails.facilities && kostDetails.facilities.length > 0 && (
                  <div className="bg-white rounded-lg p-4 mt-4 shadow-sm">
                    <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <span>🏠</span> Fasilitas
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {kostDetails.facilities.map((facility) => (
                        <span key={facility.id} className="bg-orange-100 text-orange-700 text-sm px-3 py-1 rounded-full">
                          {facility.facility}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stats Section */}
                <div className="bg-white rounded-lg p-4 mt-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <MessageCircle size={18} className="text-blue-500" />
                        <span className="font-medium">{kostDetails.reviews ? kostDetails.reviews.length : 0} Reviews</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Heart size={18} className="text-red-500" />
                        <span className="font-medium">{kostDetails.likes ? kostDetails.likes.length : 0} Likes</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-5 mt-4 shadow-sm">
                  <p className="text-sm text-gray-600">Harga per Bulan</p>
                  <p className="text-4xl font-bold text-orange-600 mt-1">
                    Rp {kostDetails.pricePerMonth.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Reviews Section */}
              {kostDetails.reviews && kostDetails.reviews.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-6 shadow-md">
                  <div className="flex items-center gap-3 mb-4">
                    <MessageCircle className="text-blue-600" size={28} />
                    <h4 className="text-lg font-semibold text-gray-800">Ulasan Penghuni ({kostDetails.reviews.length})</h4>
                  </div>
                  <div className="space-y-4 max-h-64 overflow-y-auto">
                    {kostDetails.reviews.map((review, index) => (
                      <div key={review.id} className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-blue-400">
                        <div className="flex items-start gap-3">
                          <div className="bg-blue-100 rounded-full p-2">
                            <User size={16} className="text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium text-gray-800">Pengguna #{index + 1}</span>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    size={14}
                                    className="text-yellow-400"
                                    fill="#facc15"
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {kostDetails.reviews.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <MessageCircle size={48} className="mx-auto mb-3 text-gray-300" />
                      <p>Belum ada ulasan untuk kost ini</p>
                    </div>
                  )}
                </div>
              )}

              {/* User Profile */}
              <div className="bg-gray-50 rounded-xl p-6 shadow-md">
                <div className="flex items-start gap-3">
                  <User className="text-gray-600 mt-1" size={28} />
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Profil Pemesan</h4>
                    <div className="space-y-2">
                      <p className="text-gray-600">
                        Nama: <span className="font-medium text-gray-800">{user.user?.name || user.name}</span>
                      </p>
                      <p className="text-gray-600">
                        Email: <span className="font-medium text-gray-800">{user.user?.email || user.email}</span>
                      </p>
                      <p className="text-gray-600">
                        No. Telp: <span className="font-medium text-gray-800">{user.user?.phone || user.phone || "-"}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Pilih Tanggal */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="text-orange-600" size={32} />
                <h3 className="text-2xl font-bold text-gray-800">Pilih Tanggal Menginap</h3>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 space-y-5 shadow-md">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tanggal Mulai <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={selectedStartDate}
                    onChange={(e) => setSelectedStartDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Durasi (Bulan) <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(parseInt(e.target.value))}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => (
                      <option key={month} value={month}>
                        {month} Bulan
                      </option>
                    ))}
                  </select>
                </div>

                {selectedStartDate && selectedEndDate && (
                  <div className="bg-white rounded-lg p-5 mt-4 shadow-sm">
                    <p className="text-sm font-semibold text-gray-600 mb-3">Periode Menginap</p>
                    <div className="flex items-center justify-between gap-3 text-gray-800">
                      <div className="flex-1 bg-orange-50 rounded-lg p-3 text-center">
                        <p className="text-xs text-gray-600 mb-1">Mulai</p>
                        <p className="font-semibold">{new Date(selectedStartDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                      <div className="text-orange-600 font-bold">→</div>
                      <div className="flex-1 bg-orange-50 rounded-lg p-3 text-center">
                        <p className="text-xs text-gray-600 mb-1">Selesai</p>
                        <p className="font-semibold">{new Date(selectedEndDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                    </div>
                    <p className="text-orange-600 font-bold text-center mt-3 text-lg">
                      {durationMonths} bulan
                    </p>
                  </div>
                )}
              </div>

              {availableDates.length > 0 && (
                <div className="bg-blue-50 rounded-xl p-5 shadow-sm border-l-4 border-blue-400">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                    <Calendar size={20} className="text-blue-600" />
                    Informasi Ketersediaan
                  </h4>
                  <p className="text-sm text-gray-600">
                    Pastikan tanggal yang Anda pilih tidak bertabrakan dengan booking yang sudah ada.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Metode Pembayaran */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <CreditCard className="text-orange-600" size={32} />
                <h3 className="text-2xl font-bold text-gray-800">Pilih Metode Pembayaran</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Transfer Bank */}
                <div
                  onClick={() => setPaymentMethod("transfer")}
                  className={`relative cursor-pointer rounded-xl p-6 border-2 transition-all ${paymentMethod === "transfer"
                    ? "border-orange-500 bg-orange-50 shadow-lg scale-105"
                    : "border-gray-300 bg-white hover:border-orange-300 hover:shadow-md"
                    }`}
                >
                  {paymentMethod === "transfer" && (
                    <div className="absolute top-3 right-3 bg-orange-500 text-white rounded-full p-1">
                      <Check size={16} />
                    </div>
                  )}
                  <div className="flex flex-col items-center text-center">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-all ${paymentMethod === "transfer" ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"
                      }`}>
                      <CreditCard size={36} />
                    </div>
                    <h4 className="font-bold text-lg text-gray-800 mb-2">Transfer Bank</h4>
                    <p className="text-sm text-gray-600">Bayar melalui transfer bank ke rekening yang tersedia</p>
                  </div>
                </div>

                {/* Cash */}
                <div
                  onClick={() => setPaymentMethod("cash")}
                  className={`relative cursor-pointer rounded-xl p-6 border-2 transition-all ${paymentMethod === "cash"
                    ? "border-orange-500 bg-orange-50 shadow-lg scale-105"
                    : "border-gray-300 bg-white hover:border-orange-300 hover:shadow-md"
                    }`}
                >
                  {paymentMethod === "cash" && (
                    <div className="absolute top-3 right-3 bg-orange-500 text-white rounded-full p-1">
                      <Check size={16} />
                    </div>
                  )}
                  <div className="flex flex-col items-center text-center">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-all ${paymentMethod === "cash" ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"
                      }`}>
                      <span className="text-4xl">💵</span>
                    </div>
                    <h4 className="font-bold text-lg text-gray-800 mb-2">Bayar Saat Tiba</h4>
                    <p className="text-sm text-gray-600">Bayar langsung secara tunai saat check-in di tempat</p>
                  </div>
                </div>
              </div>

              {paymentMethod && (
                <div className="bg-green-50 rounded-xl p-5 border-l-4 border-green-400">
                  <p className="text-sm text-gray-700 flex items-center gap-2">
                    <Check size={18} className="text-green-600" />
                    <span>Metode pembayaran <span className="font-semibold">{paymentMethod === "transfer" ? "Transfer Bank" : "Bayar Saat Tiba"}</span> telah dipilih</span>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Konfirmasi Pembayaran */}
          {currentStep === 4 && kostDetails && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Check className="text-green-600" size={32} />
                <h3 className="text-2xl font-bold text-gray-800">Konfirmasi Pemesanan</h3>
              </div>

              {/* Summary */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 space-y-3 shadow-md">
                <h4 className="font-bold text-gray-800 text-xl mb-4">Ringkasan Pesanan</h4>

                <div className="flex justify-between items-center py-3 border-b border-orange-200">
                  <span className="text-gray-600">Nama Kost</span>
                  <span className="font-semibold text-gray-800">{kostDetails.name}</span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-orange-200">
                  <span className="text-gray-600">Durasi</span>
                  <span className="font-semibold text-gray-800">{durationMonths} Bulan</span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-orange-200">
                  <span className="text-gray-600">Tanggal Mulai</span>
                  <span className="font-semibold text-gray-800">
                    {new Date(selectedStartDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-orange-200">
                  <span className="text-gray-600">Tanggal Selesai</span>
                  <span className="font-semibold text-gray-800">
                    {new Date(selectedEndDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-orange-200">
                  <span className="text-gray-600">Metode Pembayaran</span>
                  <span className="font-semibold text-gray-800">
                    {paymentMethod === "transfer" ? "Transfer Bank" : "Bayar Saat Tiba"}
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-orange-200">
                  <span className="text-gray-600">Harga per Bulan</span>
                  <span className="font-semibold text-gray-800">
                    Rp {kostDetails.pricePerMonth.toLocaleString()}
                  </span>
                </div>

                <div className="bg-white rounded-lg p-5 mt-4 shadow-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-gray-800">Total Pembayaran</span>
                    <span className="text-4xl font-bold text-orange-600">
                      Rp {totalPayment.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div className="bg-blue-50 rounded-xl p-5 shadow-sm border-l-4 border-blue-400">
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span>ℹ️</span> Informasi Penting
                </h4>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Setelah konfirmasi, silakan lakukan pembayaran sesuai metode yang dipilih</li>
                  <li>• Status booking akan 'pending' hingga dikonfirmasi oleh pihak kost</li>
                  <li>• Anda dapat melihat status pemesanan di halaman "Pemesanan"</li>
                  <li>• Hubungi admin jika ada kendala dalam proses pemesanan</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-6 flex justify-between items-center bg-gray-50 rounded-b-2xl">
          <button
            onClick={() => {
              if (currentStep > 1) {
                setCurrentStep(currentStep - 1);
              } else {
                onClose();
              }
            }}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-medium transition-colors"
          >
            {currentStep === 1 ? "Batal" : "Kembali"}
          </button>

          {currentStep < 4 ? (
            <button
              onClick={() => {
                if (currentStep === 2 && (!selectedStartDate || !durationMonths)) {
                  alert("Harap lengkapi tanggal dan durasi menginap");
                  return;
                }
                if (currentStep === 3 && !paymentMethod) {
                  alert("Harap pilih metode pembayaran");
                  return;
                }
                setCurrentStep(currentStep + 1);
              }}
              className="px-8 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium shadow-md transition-all"
            >
              Lanjutkan
            </button>
          ) : (
            <button
              onClick={handleSubmitBooking}
              disabled={bookingLoading}
              className="px-8 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-bold disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg transition-all"
            >
              {bookingLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <Check size={20} />
                  <span>Konfirmasi Booking</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Component KostList dengan Card Grid yang Lebih Menarik
const KostList = ({ targetRef }) => {
  const router = useRouter();
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [filterGender, setFilterGender] = useState("all");
  const [selectedKost, setSelectedKost] = useState(null);
  const [likedKosts, setLikedKosts] = useState(new Set());

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser.data);
      setToken(parsedUser.token);
    }
  }, []);

  useEffect(() => {
    const fetchKosts = async () => {
      try {
        const response = await fetch("http://localhost:5000/kos");
        const result = await response.json();
        if (result.status && result.data) {
          setKosts(result.data);
        }
      } catch (error) {
        console.error("Gagal mengambil data kos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchKosts();
  }, []);

  const filteredKosts = kosts.filter((kost) =>
    filterGender === "all" ? true : kost.gender === filterGender
  );

  const handleBookingClick = (kost) => {
    if (!user || !token) {
      const confirmLogin = confirm("Anda belum login. Ingin login sekarang?");
      if (confirmLogin) {
        router.push("/auth/masuk");
      }
      return;
    }
    setSelectedKost(kost);
  };

  const handleLikeToggle = (kostId) => {
    setLikedKosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(kostId)) {
        newSet.delete(kostId);
      } else {
        newSet.add(kostId);
      }
      return newSet;
    });
  };

  // Helper function to get average rating from reviews
  const getAverageRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0;
    // Since the API doesn't include rating in reviews, we'll use a default or you can modify the API
    // For now, return a default rating of 4.0 if there are reviews
    return reviews.length > 0 ? 4.0 : 0;
  };

  return (
    <>
      <Navbar />
      <div
        ref={targetRef}
        className="flex justify-center items-center min-h-screen pt-16 pb-8 bg-gradient-to-b from-yellow-50 to-orange-50"
      >
        <div className="container mx-auto py-10">
          <h2 className="text-4xl font-bold text-center mb-4 text-orange-600">
            🏠 Daftar Kos SenjaKost 🏠
          </h2>
          <p className="text-center text-gray-600 mb-8">Temukan kost impian Anda dengan fasilitas terbaik</p>

          {/* Filter */}
          <div className="flex justify-center mb-8">
            <select
              className="border-2 border-orange-400 rounded-lg p-3 text-gray-700 bg-white shadow-md hover:border-orange-500 transition-colors"
              value={filterGender}
              onChange={(e) => setFilterGender(e.target.value)}
            >
              <option value="all">🏘️ Semua Gender</option>
              <option value="male">👨 Khusus Laki-laki</option>
              <option value="female">👩 Khusus Perempuan</option>
            </select>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex flex-col justify-center items-center h-64">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-500 mb-4"></div>
              <p className="text-gray-600">Memuat daftar kos...</p>
            </div>
          ) : filteredKosts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Tidak ada kost yang tersedia untuk filter ini</p>
            </div>
          ) : (
            <div className="px-4 sm:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredKosts.map((kost) => {
                const reviewsCount = kost.reviews ? kost.reviews.length : 0;
                const likesCount = kost.likes ? kost.likes.length : 0;
                const rating = getAverageRating(kost.reviews);
                const isLiked = likedKosts.has(kost.id);

                return (
                  <div
                    key={kost.id}
                    className="group bg-white border border-orange-100 shadow-lg hover:shadow-2xl transition-all duration-300 rounded-2xl overflow-hidden transform hover:-translate-y-2"
                  >
                    {/* Image Container */}
                    <div className="relative h-52 overflow-hidden">
                      <img
                        src={
                          kost.images?.[0]?.file
                            ? `http://localhost:5000/kos_picture/${kost.images[0].file}`
                            : "/default_image_senjakost.png"
                        }
                        alt={kost.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.src = "/default_image_senjakost.png";
                        }}
                      />

                      {/* Like Button Overlay */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLikeToggle(kost.id);
                        }}
                        className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-300 ${isLiked
                          ? "bg-red-500 text-white scale-110"
                          : "bg-white bg-opacity-90 text-gray-600 hover:bg-red-500 hover:text-white"
                          }`}
                      >
                        <Heart size={20} fill={isLiked ? "white" : "none"} />
                      </button>

                      {/* Gender Badge */}
                      <div className="absolute top-3 left-3 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
                        {kost.gender === "male" ? "👨 Pria" : kost.gender === "female" ? "👩 Wanita" : "👫 Campuran"}
                      </div>

                      {/* Rating Badge */}
                      {rating > 0 && (
                        <div className="absolute bottom-3 left-3 bg-white bg-opacity-95 px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                          <Star size={14} className="text-yellow-400" fill="#facc15" />
                          <span className="text-sm font-bold text-gray-800">{rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5 bg-gradient-to-b from-white to-orange-50">
                      <h3 className="text-lg font-bold text-orange-700 mb-2 line-clamp-1">
                        {kost.name}
                      </h3>

                      <p className="text-gray-600 text-sm mb-2 flex items-start gap-2 line-clamp-2">
                        <MapPin size={16} className="mt-0.5 flex-shrink-0 text-orange-500" />
                        <span>{kost.address}</span>
                      </p>

                      {/* Stats Row */}
                      <div className="flex items-center gap-4 mb-3 text-xs text-gray-600">
                        <div className="flex items-center gap-1">
                          <MessageCircle size={14} className="text-blue-500" />
                          <span>{reviewsCount} reviews</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Heart size={14} className="text-red-500" />
                          <span>{likesCount + (isLiked ? 1 : 0)} likes</span>
                        </div>
                      </div>

                      {/* Facilities Preview */}
                      {kost.facilities && kost.facilities.length > 0 && (
                        <div className="mb-3">
                          <div className="flex flex-wrap gap-1">
                            {kost.facilities.slice(0, 3).map((facility, index) => (
                              <span key={facility.id} className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full">
                                {facility.facility}
                              </span>
                            ))}
                            {kost.facilities.length > 3 && (
                              <span className="text-orange-500 text-xs">+{kost.facilities.length - 3} lainnya</span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Price */}
                      <div className="bg-orange-100 rounded-lg p-3 mb-4">
                        <p className="text-xs text-gray-600 mb-1">Harga per Bulan</p>
                        <p className="text-2xl font-bold text-orange-600">
                          Rp {kost.pricePerMonth.toLocaleString()}
                        </p>
                      </div>

                      {/* Button */}
                      <button
                        onClick={() => handleBookingClick(kost)}
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg px-4 py-3 font-semibold transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
                      >
                        Pesan Sekarang
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {selectedKost && (
        <KostBookingModal
          selectedKost={selectedKost}
          onClose={() => setSelectedKost(null)}
        />
      )}
      <Footer />
    </>
  );
};

export default KostList;