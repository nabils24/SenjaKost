"use client";

import { useEffect, useState } from "react";

const KostList = ({ targetRef }) => {
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [filterGender, setFilterGender] = useState("all");
  const [selectedKost, setSelectedKost] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser.data.user);
      setToken(parsedUser.data.token);
    }
  }, []);

  useEffect(() => {
    const fetchKosts = async () => {
      try {
        const response = await fetch("http://localhost:5000/kos", {});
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

  const getFacilityIcon = (facility) => {
    const icons = {
      'ac': '❄️',
      'tv': '📺',
      'wifi': '📶',
      'kmr mandi dlm': '🚿',
      'kasur': '🛏️',
      'lemari': '🗄️',
      'meja': '📝',
      'kursi': '🪑',
      'parkir': '🅿️',
      'dapur': '🍳',
      'kulkas': '🧊',
      'laundry': '👕'
    };
    return icons[facility.toLowerCase()] || '✨';
  };

  const getGenderDisplay = (gender) => {
    switch (gender) {
      case 'male': return { text: 'Khusus Laki-laki', icon: '👨', color: 'text-blue-600' };
      case 'female': return { text: 'Khusus Perempuan', icon: '👩', color: 'text-pink-600' };
      case 'all': return { text: 'Campur', icon: '👥', color: 'text-green-600' };
      default: return { text: gender, icon: '👤', color: 'text-gray-600' };
    }
  };

  const getBookingStatus = (books) => {
    if (!books || books.length === 0) return { text: 'Tersedia', color: 'bg-green-100 text-green-700' };
    const hasAccepted = books.some(book => book.status === 'accept');
    if (hasAccepted) return { text: 'Terisi', color: 'bg-red-100 text-red-700' };
    return { text: 'Menunggu', color: 'bg-yellow-100 text-yellow-700' };
  };

  const filteredKosts = kosts.filter((kost) =>
    filterGender === "all" ? true : kost.gender === filterGender
  );

  const fetchKostDetail = async (kosId) => {
    setDetailLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/kos/${kosId}`);
      const result = await response.json();
      if (result.status && result.data) {
        setSelectedKost(result.data);
        setShowModal(true);
      }
    } catch (error) {
      console.error("Gagal mengambil detail kos:", error);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleViewDetail = (kost) => {
    fetchKostDetail(kost.id);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedKost(null);
  };

  return (
    <div
      ref={targetRef}
      className="flex justify-center items-center min-h-screen pt-16 pb-8 bg-gradient-to-br from-orange-50 to-yellow-50"
    >
      <div className="container mx-auto py-10">
        <h2 className="text-4xl font-bold text-center mb-8 text-orange-600">
          🏠 Daftar Kos SenjaKost 🏠
        </h2>

        {/* Filter */}
        <div className="flex justify-center mb-8">
          <select
            className="border-2 border-orange-300 rounded-xl p-3 text-gray-700 bg-white shadow-lg hover:shadow-xl transition-shadow"
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
          >
            <option value="all">Semua Gender</option>
            <option value="male">Khusus Laki-laki</option>
            <option value="female">Khusus Perempuan</option>
          </select>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
            <p className="text-gray-500 mt-2">Memuat daftar kos...</p>
          </div>
        ) : (
          <div className="px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredKosts.map((kost) => {
              const genderInfo = getGenderDisplay(kost.gender);
              const bookingStatus = getBookingStatus(kost.books);
              const hasDiscount = kost.discountPercent > 0;
              const discountedPrice = hasDiscount ? kost.pricePerMonth * (1 - kost.discountPercent / 100) : kost.pricePerMonth;

              return (
                <div
                  key={kost.id}
                  className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 overflow-hidden border border-orange-100"
                >
                  {/* Image Section */}
                  <div className="relative">
                    <img
                      src={
                        kost.images[0]?.file
                          ? `http://localhost:5000/kos_picture/${kost.images[0].file}`
                          : "/default_image_senjakost.png"
                      }
                      alt={kost.name}
                      className="h-48 w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/default_image_senjakost.png";
                      }}
                    />

                    {/* Status Badge */}
                    <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-sm font-semibold ${bookingStatus.color}`}>
                      {bookingStatus.text}
                    </div>

                    {/* Discount Badge */}
                    {hasDiscount && (
                      <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-bold">
                        -{kost.discountPercent}%
                      </div>
                    )}

                    {/* Like Count */}
                    <div className="absolute bottom-3 right-3 bg-white bg-opacity-90 rounded-full px-2 py-1 flex items-center gap-1">
                      <span className="text-red-500">❤️</span>
                      <span className="text-sm font-semibold">{kost.likes?.length || 0}</span>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-6">
                    {/* Title and Location */}
                    <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2">
                      {kost.name}
                    </h3>

                    <div className="space-y-2 mb-4">
                      <p className="text-gray-600 text-sm flex items-center gap-2">
                        <span>📍</span>
                        <span className="line-clamp-2">{kost.address}</span>
                      </p>

                      <div className="flex items-center justify-between">
                        <p className={`text-sm flex items-center gap-1 ${genderInfo.color}`}>
                          <span>{genderInfo.icon}</span>
                          <span>{genderInfo.text}</span>
                        </p>

                        {kost.kampus && (
                          <p className="text-sm text-blue-600 flex items-center gap-1">
                            <span>🎓</span>
                            <span>{kost.kampus}</span>
                          </p>
                        )}
                      </div>

                      {kost.kota && (
                        <p className="text-sm text-purple-600 flex items-center gap-1">
                          <span>🌆</span>
                          <span>{kost.kota}</span>
                        </p>
                      )}
                    </div>

                    {/* Facilities */}
                    {kost.facilities && kost.facilities.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Fasilitas:</h4>
                        <div className="flex flex-wrap gap-2">
                          {kost.facilities.slice(0, 4).map((facility) => (
                            <span
                              key={facility.id}
                              className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs flex items-center gap-1"
                            >
                              <span>{getFacilityIcon(facility.facility)}</span>
                              <span>{facility.facility}</span>
                            </span>
                          ))}
                          {kost.facilities.length > 4 && (
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                              +{kost.facilities.length - 4} lainnya
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Reviews */}
                    {kost.reviews && kost.reviews.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                          <span>💬</span>
                          <span>Review ({kost.reviews.length}):</span>
                        </h4>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-sm text-gray-600 italic line-clamp-2">
                            "{kost.reviews[0].comment}"
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        {hasDiscount ? (
                          <div>
                            <p className="text-lg font-bold text-green-600">
                              Rp {discountedPrice.toLocaleString()}/bulan
                            </p>
                            <p className="text-sm text-gray-500 line-through">
                              Rp {kost.pricePerMonth.toLocaleString()}
                            </p>
                          </div>
                        ) : (
                          <p className="text-lg font-bold text-orange-600">
                            Rp {kost.pricePerMonth.toLocaleString()}/bulan
                          </p>
                        )}
                      </div>

                      {kost.kalender && (
                        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">
                          {kost.kalender}
                        </span>
                      )}
                    </div>

                    {/* Action Button */}
                    <button
                      className="w-full bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                      onClick={() => handleViewDetail(kost)}
                    >
                      Lihat Detail
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showModal && selectedKost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">{selectedKost.name}</h2>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ✕
                </button>
              </div>

              {/* Images Gallery */}
              {selectedKost.images && selectedKost.images.length > 0 && (
                <div className="mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedKost.images.map((image, index) => (
                      <img
                        key={image.id}
                        src={`http://localhost:5000/kos_picture/${image.file}`}
                        alt={`${selectedKost.name} ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.src = "/default_image_senjakost.png";
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-orange-600">Informasi Dasar</h3>
                  <div className="space-y-2">
                    <p className="flex items-center gap-2">
                      <span>📍</span>
                      <span className="font-medium">Alamat:</span>
                      <span>{selectedKost.address}</span>
                    </p>
                    {selectedKost.kota && (
                      <p className="flex items-center gap-2">
                        <span>🌆</span>
                        <span className="font-medium">Kota:</span>
                        <span>{selectedKost.kota}</span>
                      </p>
                    )}
                    {selectedKost.kampus && (
                      <p className="flex items-center gap-2">
                        <span>🎓</span>
                        <span className="font-medium">Kampus:</span>
                        <span>{selectedKost.kampus}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2">
                      <span>{getGenderDisplay(selectedKost.gender).icon}</span>
                      <span className="font-medium">Gender:</span>
                      <span className={getGenderDisplay(selectedKost.gender).color}>
                        {getGenderDisplay(selectedKost.gender).text}
                      </span>
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3 text-orange-600">Harga & Status</h3>
                  <div className="space-y-2">
                    <div>
                      <span className="font-medium">Harga:</span>
                      {selectedKost.discountPercent > 0 ? (
                        <div>
                          <p className="text-lg font-bold text-green-600">
                            Rp {(selectedKost.pricePerMonth * (1 - selectedKost.discountPercent / 100)).toLocaleString()}/bulan
                          </p>
                          <p className="text-sm text-gray-500 line-through">
                            Rp {selectedKost.pricePerMonth.toLocaleString()}
                          </p>
                          <span className="bg-red-500 text-white px-2 py-1 rounded text-xs">
                            Diskon {selectedKost.discountPercent}%
                          </span>
                        </div>
                      ) : (
                        <p className="text-lg font-bold text-orange-600">
                          Rp {selectedKost.pricePerMonth.toLocaleString()}/bulan
                        </p>
                      )}
                    </div>
                    {selectedKost.kalender && (
                      <p>
                        <span className="font-medium">Periode:</span>
                        <span className="ml-2 bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm">
                          {selectedKost.kalender}
                        </span>
                      </p>
                    )}
                    <p>
                      <span className="font-medium">Status:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-sm ${getBookingStatus(selectedKost.books).color}`}>
                        {getBookingStatus(selectedKost.books).text}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Facilities */}
              {selectedKost.facilities && selectedKost.facilities.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3 text-orange-600">Fasilitas</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {selectedKost.facilities.map((facility) => (
                      <div
                        key={facility.id}
                        className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-center gap-2"
                      >
                        <span className="text-xl">{getFacilityIcon(facility.facility)}</span>
                        <span className="text-sm font-medium">{facility.facility}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews */}
              {selectedKost.reviews && selectedKost.reviews.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3 text-orange-600 flex items-center gap-2">
                    <span>💬</span>
                    <span>Review ({selectedKost.reviews.length})</span>
                  </h3>
                  <div className="space-y-3">
                    {selectedKost.reviews.map((review) => (
                      <div key={review.id} className="bg-gray-50 rounded-lg p-4">
                        <p className="text-gray-700 italic">"{review.comment}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Likes */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-red-500 text-xl">❤️</span>
                  <span className="font-medium">{selectedKost.likes?.length || 0} orang menyukai kos ini</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={closeModal}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-semibold py-3 px-4 rounded-xl transition-all duration-300"
                >
                  Tutup
                </button>
                <button className="flex-1 bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300">
                  Hubungi Pemilik
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Modal */}
      {detailLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
            <span>Memuat detail kos...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default KostList;
