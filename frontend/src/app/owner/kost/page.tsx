"use client";

import { useEffect, useState, useRef } from "react";
import axios from "axios";

export default function KostPage() {
  const [kostItems, setKostItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({
    id: null,
    role: null,
    name: null,
    profile_picture: null,
    email: null
  });
  const [token, setToken] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchId, setSearchId] = useState("");
  const [showPromo, setShowPromo] = useState(false);

  const [newItem, setNewItem] = useState({
    name: "",
    address: "",
    pricePermonth: "",
    pricePerMonth: "", // Tambahkan untuk konsistensi
    discountPercent: "",
    gender: "",
    kampus: "",
    kota: "",
    kalender: "",
    images: [],
    facilities: ["", "", ""]
  });

  const [imagePreviews, setImagePreviews] = useState([]);
  const fileInputRef = useRef(null);

  const kampusList = ["UGM", "UNDIP", "UNPAD", "STAN", "UNAIR", "UB", "UI", "ITS", "ITB", "UNS", "TELKOM", "UNESA", "BINUS", "UMM"];
  const kotaList = ["Jakarta", "Bandung", "Surabaya", "Medan", "Semarang", "Makassar", "Palembang", "Batam", "Malang", "Bogor", "Depok", "Tangerang", "Solo", "Makasar", "Yogyakarta", "Bekasi"];
  const kalenderList = ["minggu", "bulan", "tahun"];

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      //console.log("Stored user found:", parsedUser);
      setUser(parsedUser.data);
      setToken(parsedUser.token);
      //console.log("User and token set:", parsedUser.data.user, parsedUser.token);

    }
  }, []);

  useEffect(() => {
    // Pastikan token dan user sudah tersedia sebelum fetch
    if (!token || !user) return;
    console.log("Fetching kost data with token:", token, "and user:", user);
    fetchKostData();
  }, [token, user]); // Tambahkan user sebagai dependency

  const fetchKostData = async () => {
    try {
      setLoading(true);
      // Tambahkan userId sebagai query parameter
      const userId = user?.id || user?._id;
      const response = await axios.get(`http://localhost:5000/kos?userId=${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.status && response.data.data) {
        setKostItems(response.data.data);
        console.log("Kost data fetched:", response.data.data);
      }
    } catch (error) {
      console.error("Gagal mengambil data kos:", error);
      alert("Gagal mengambil data kos");
    } finally {
      setLoading(false);
    }
  };

  const fetchPromoKost = async () => {
    try {
      setLoading(true);
      // Tambahkan userId untuk promo kost juga
      const userId = user?.id || user?._id;
      const response = await axios.get(`http://localhost:5000/kos/promo?userId=${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.status && response.data.data) {
        setKostItems(response.data.data);
        setShowPromo(true);
      }
    } catch (error) {
      console.error("Gagal mengambil data promo:", error);
      alert("Gagal mengambil data promo");
    } finally {
      setLoading(false);
    }
  };

  const searchKostById = async () => {
    if (!searchId.trim()) {
      alert("Masukkan ID kost terlebih dahulu");
      return;
    }
    try {
      setLoading(true);
      // Tambahkan userId untuk pencarian juga
      const userId = user?.id || user?._id;
      const response = await axios.get(`http://localhost:5000/kos/${searchId}?userId=${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.status && response.data.data) {
        setKostItems([response.data.data]);
      }
    } catch (error) {
      console.error("Gagal mencari kos:", error);
      alert("Kos tidak ditemukan atau bukan milik Anda");
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setIsAddModalOpen(true);
    setImagePreviews([]);
  };

  const closeAddModal = () => {
    setNewItem({
      name: "",
      address: "",
      pricePermonth: "",
      pricePerMonth: "", // Tambahkan untuk konsistensi
      discountPercent: "",
      gender: "",
      kampus: "",
      kota: "",
      kalender: "",
      images: [],
      facilities: ["", "", ""]
    });
    setImagePreviews([]);
    setIsAddModalOpen(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openEditModal = (item) => {
    setCurrentItem({
      id: item.id || item._id || "",
      _id: item._id || item.id || "",
      name: item.name || "",
      address: item.address || "",
      pricePermonth: item.pricePerMonth || item.pricePermonth || "",
      pricePerMonth: item.pricePerMonth || item.pricePermonth || "",
      discountPercent: item.discountPercent || "",
      gender: item.gender || "",
      kampus: item.kampus || "",
      kota: item.kota || "",
      kalender: item.kalender || "",
      images: item.images || [],
      facilities: item.facilities ? item.facilities.map(f => f.facility || f) : ["", "", ""],
      newImages: [] // Initialize untuk upload gambar baru
    });
    setIsEditModalOpen(true);
    setImagePreviews([]); // Reset image previews
  };

  const closeEditModal = () => {
    setCurrentItem(null);
    setIsEditModalOpen(false);
  };

  const openDeleteModal = (item) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setItemToDelete(null);
    setIsDeleteModalOpen(false);
  };

  // Perbaiki handleAddChange untuk konsistensi
  const handleAddChange = (event) => {
    const { name, value, files } = event.target;
    if (name === "images") {
      if (files && files.length > 0) {
        const filesArray = Array.from(files);
        if (filesArray.length > 10) {
          alert("Maksimal 10 gambar");
          return;
        }
        const previews = filesArray.map(file => URL.createObjectURL(file));
        setImagePreviews(previews);
        setNewItem({ ...newItem, images: filesArray });
      }
    } else if (name === "pricePerMonth") {
      // Sinkronkan kedua field price
      setNewItem({ ...newItem, pricePerMonth: value, pricePermonth: value });
    } else {
      setNewItem({ ...newItem, [name]: value });
    }
  };

  const handleFacilityChange = (index, value) => {
    const newFacilities = [...(newItem.facilities || [])];
    newFacilities[index] = value || "";
    setNewItem({ ...newItem, facilities: newFacilities });
  };

  const addFacilityField = () => {
    if (newItem.facilities.length >= 100) {
      alert("Maksimal 100 fasilitas");
      return;
    }
    setNewItem({ ...newItem, facilities: [...newItem.facilities, ""] });
  };

  const removeFacilityField = (index) => {
    if (newItem.facilities.length <= 3) {
      alert("Minimal 3 fasilitas");
      return;
    }
    const newFacilities = newItem.facilities.filter((_, i) => i !== index);
    setNewItem({ ...newItem, facilities: newFacilities });
  };

  const handleEditFacilityChange = (index, value) => {
    const newFacilities = [...(currentItem.facilities || [])];
    newFacilities[index] = value || "";
    setCurrentItem({ ...currentItem, facilities: newFacilities });
  };

  const addEditFacilityField = () => {
    const currentFacilities = currentItem.facilities || [];
    if (currentFacilities.length >= 100) {
      alert("Maksimal 100 fasilitas");
      return;
    }
    setCurrentItem({ ...currentItem, facilities: [...currentFacilities, ""] });
  };

  const removeEditFacilityField = (index) => {
    const currentFacilities = currentItem.facilities || [];
    if (currentFacilities.length <= 3) {
      alert("Minimal 3 fasilitas");
      return;
    }
    const newFacilities = currentFacilities.filter((_, i) => i !== index);
    setCurrentItem({ ...currentItem, facilities: newFacilities });
  };

  const handleAddSubmit = async (event) => {
    event.preventDefault();

    // Tambahkan pengecekan user
    if (!user) {
      alert("User tidak ditemukan. Silakan login ulang.");
      return;
    }

    if (!newItem.name || !newItem.address || !newItem.pricePermonth || !newItem.gender || !newItem.kampus || !newItem.kota || !newItem.kalender) {
      alert("Mohon lengkapi semua field yang diperlukan");
      return;
    }

    if (newItem.images.length < 1) {
      alert("Minimal 1 gambar");
      return;
    }

    const validFacilities = newItem.facilities.filter(f => f.trim() !== "");
    if (validFacilities.length < 3) {
      alert("Minimal 3 fasilitas harus diisi");
      return;
    }

    // Prepare data untuk dikirim
    const kosData = {
      userId: user.id || user._id,
      name: newItem.name,
      address: newItem.address,
      pricePerMonth: newItem.pricePermonth,
      discountPercent: newItem.discountPercent || 0,
      gender: newItem.gender,
      kampus: newItem.kampus,
      kota: newItem.kota,
      kalender: newItem.kalender,
      facilities: validFacilities.map(facility => ({ facility })), // Format sesuai backend
      images: newItem.images.map(image => ({ file: image.name })) // Format sesuai backend
    };

    const formData = new FormData();

    // Append basic data
    formData.append("userId", kosData.userId.toString());
    formData.append("name", kosData.name);
    formData.append("address", kosData.address);
    formData.append("pricePerMonth", kosData.pricePerMonth.toString());
    formData.append("discountPercent", kosData.discountPercent.toString());
    formData.append("gender", kosData.gender);
    formData.append("kampus", kosData.kampus);
    formData.append("kota", kosData.kota);
    formData.append("kalender", kosData.kalender);

    // Append images as files
    newItem.images.forEach((image) => {
      formData.append("images", image);
    });

    // Append facilities sebagai JSON string array of objects
    formData.append("facilities", JSON.stringify(kosData.facilities));

    try {
      const response = await axios.post(
        "http://localhost:5000/kos",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.status) {
        alert("Kos berhasil ditambahkan");
        fetchKostData();
        closeAddModal();
        imagePreviews.forEach(preview => URL.revokeObjectURL(preview));
      }
    } catch (error) {
      console.error("Gagal menambah data kos:", error);
      alert("Gagal menambah kos. Silakan coba lagi.");
    }
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();

    // Tambahkan pengecekan user
    if (!user) {
      alert("User tidak ditemukan. Silakan login ulang.");
      return;
    }

    const validFacilities = (currentItem.facilities || []).filter(f => f && f.trim() !== "");
    if (validFacilities.length < 3) {
      alert("Minimal 3 fasilitas harus diisi");
      return;
    }

    const formData = new FormData();
    formData.append("userId", (user.id || user._id).toString());
    formData.append("name", currentItem.name || "");
    formData.append("address", currentItem.address || "");
    formData.append("pricePerMonth", currentItem.pricePermonth || "");
    formData.append("discountPercent", currentItem.discountPercent || "0");
    formData.append("gender", currentItem.gender || "");
    formData.append("kampus", currentItem.kampus || "");
    formData.append("kota", currentItem.kota || "");
    formData.append("kalender", currentItem.kalender || "");

    if (currentItem.newImages && currentItem.newImages.length > 0) {
      currentItem.newImages.forEach((image) => {
        formData.append("images", image);
      });
    }

    // Format facilities sebagai JSON array of objects
    const facilitiesData = validFacilities.map(facility => ({ facility }));
    formData.append("facilities", JSON.stringify(facilitiesData));

    try {
      const response = await axios.put(
        `http://localhost:5000/kos/${currentItem.id || currentItem._id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      if (response.data.status) {
        alert("Kos berhasil diupdate");
        fetchKostData();
        closeEditModal();
      }
    } catch (error) {
      console.error("Gagal mengupdate data kos:", error);
      alert("Gagal mengupdate kos");
    }
  };

  const handleDelete = async () => {
    try {
      const response = await axios.delete(
        `http://localhost:5000/kos/${itemToDelete.id || itemToDelete._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.status) {
        alert("Kos berhasil dihapus");
        fetchKostData();
        closeDeleteModal();
      }
    } catch (error) {
      console.error("Gagal menghapus data kos:", error);
      alert("Gagal menghapus kos");
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="container mx-auto bg-orange-50 px-4 py-8">
      <h1 className="text-3xl font-bold text-center text-pink-600 mb-8">
        Manajemen Kost 🏠
      </h1>

      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="Cari berdasarkan ID..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500 flex-1 md:w-64"
          />
          <button
            onClick={searchKostById}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
          >
            Cari
          </button>
          <button
            onClick={fetchKostData}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
          >
            Reset
          </button>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={fetchPromoKost}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition-colors flex-1 md:flex-none"
          >
            Lihat Promo
          </button>
          <button
            onClick={openAddModal}
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded transition-colors flex-1 md:flex-none"
          >
            Tambah Kost
          </button>
        </div>
      </div>

      {kostItems.filter(item =>
        item.userId === (user?.id || user?._id) ||
        item.user?.id === (user?.id || user?._id) ||
        item.user?._id === (user?.id || user?._id)
      ).length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">Anda belum memiliki kost.</p>
          <button
            onClick={openAddModal}
            className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded transition-colors"
          >
            Tambah Kost Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {kostItems
            .filter(item =>
              item.userId === (user?.id || user?._id) ||
              item.user?.id === (user?.id || user?._id) ||
              item.user?._id === (user?.id || user?._id)
            )
            .map((item) => (
              <div
                key={item.id || item._id}
                className="bg-white rounded-lg shadow-lg border border-pink-300 p-4 flex flex-col justify-between hover:scale-105 transition transform"
              >
                {item.images && item.images.length > 0 ? (
                  <img
                    src={
                      item.images[0]?.file
                        ? `http://localhost:5000/kos_picture/${item.images[0].file}`
                        : "/default_image_senjakost.png"
                    }
                    alt={item.name}
                    className="h-48 w-full object-cover rounded-t-2xl"
                    onError={(e) => {
                      e.currentTarget.src = "/default_image_senjakost.png";
                    }}
                  />
                ) : (
                  <div className="w-full h-40 bg-pink-100 flex items-center justify-center rounded-md mb-4">
                    <span className="text-pink-500 text-lg">No Image</span>
                  </div>
                )}
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-pink-600 mb-2">
                    {item.name}
                  </h2>
                  <p className="text-gray-700 mb-1 text-sm">{item.address}</p>
                  <p className="text-gray-700 mb-1">Gender: {item.gender}</p>
                  <p className="text-gray-700 mb-1">Kampus: {item.kampus}</p>
                  <p className="text-gray-700 mb-1">Kota: {item.kota}</p>
                  <p className="text-gray-800 font-semibold mb-1">
                    Harga: Rp {parseInt(item.pricePerMonth).toLocaleString('id-ID')} / {item.kalender}
                  </p>
                  {item.discountPercent > 0 && (
                    <p className="text-green-600 font-semibold mb-2">
                      Diskon: {item.discountPercent}%
                    </p>
                  )}
                  {item.facilities && item.facilities.length > 0 && (
                    <p className="text-gray-600 text-sm mb-2">
                      Fasilitas: {
                        item.facilities
                          .slice(0, 3)
                          .map(f => f.facility)
                          .join(", ")
                      }{item.facilities.length > 3 ? "..." : ""}
                    </p>
                  )}
                </div>
                <div className="flex justify-between mt-4">
                  <button
                    onClick={() => openEditModal(item)}
                    className="bg-pink-500 hover:bg-pink-600 text-white px-3 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => openDeleteModal(item)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 overflow-y-auto p-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-2xl my-8">
            <h2 className="text-2xl font-bold text-pink-600 mb-4">
              Tambah Kost Baru 🏠
            </h2>
            <form onSubmit={handleAddSubmit} className="max-h-[70vh] overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">Nama Kost *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={newItem.name}
                    onChange={handleAddChange}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Alamat *</label>
                  <textarea
                    name="address"
                    required
                    value={newItem.address}
                    onChange={handleAddChange}
                    rows="3"
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2">Harga per Bulan *</label>
                    <input
                      type="number"
                      name="pricePerMonth"
                      required
                      value={newItem.pricePerMonth || newItem.pricePermonth || ""}
                      onChange={handleAddChange}
                      className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2">Diskon (%)</label>
                    <input
                      type="number"
                      name="discountPercent"
                      value={newItem.discountPercent || ""}
                      onChange={handleAddChange}
                      min="0"
                      max="100"
                      className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Gender *</label>
                  <select
                    name="gender"
                    required
                    value={newItem.gender || ""}
                    onChange={handleAddChange}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    <option value="">Pilih Gender</option>
                    <option value="male">Pria</option>
                    <option value="female">Wanita</option>
                    <option value="all">Campur</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Kampus *</label>
                  <select
                    name="kampus"
                    required
                    value={newItem.kampus || ""}
                    onChange={handleAddChange}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    <option value="">Pilih Kampus</option>
                    {kampusList.map(k => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Kota *</label>
                  <select
                    name="kota"
                    required
                    value={newItem.kota || ""}
                    onChange={handleAddChange}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    <option value="">Pilih Kota</option>
                    {kotaList.map(k => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Periode Pembayaran *</label>
                  <div className="flex gap-4">
                    {kalenderList.map(k => (
                      <label key={k} className="flex items-center">
                        <input
                          type="radio"
                          name="kalender"
                          value={k}
                          checked={newItem.kalender === k}
                          onChange={handleAddChange}
                          className="mr-2"
                        />
                        {k.charAt(0).toUpperCase() + k.slice(1)}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Gambar * (Min 1, Max 10)</label>
                  <input
                    type="file"
                    name="images"
                    ref={fileInputRef}
                    required
                    multiple
                    accept="image/png, image/jpeg, image/jpg"
                    onChange={handleAddChange}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                  {imagePreviews.length > 0 && (
                    <div className="mt-2 grid grid-cols-5 gap-2">
                      {imagePreviews.map((preview, idx) => (
                        <img
                          key={idx}
                          src={preview}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-20 object-cover rounded"
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Fasilitas * (Min 3, Max 100)</label>
                  {(newItem.facilities || []).map((facility, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={facility || ""}
                        onChange={(e) => handleFacilityChange(index, e.target.value)}
                        placeholder={`Fasilitas ${index + 1}`}
                        className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                      {(newItem.facilities || []).length > 3 && (
                        <button
                          type="button"
                          onClick={() => removeFacilityField(index)}
                          className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  ))}
                  {(newItem.facilities || []).length < 100 && (
                    <button
                      type="button"
                      onClick={addFacilityField}
                      className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 mt-2"
                    >
                      Tambah Fasilitas
                    </button>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && currentItem && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 overflow-y-auto p-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-2xl my-8">
            <h2 className="text-2xl font-bold text-pink-600 mb-4">
              Edit Kost ✨
            </h2>
            <form onSubmit={handleEditSubmit} className="max-h-[70vh] overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">Nama Kost *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={currentItem.name || ""}
                    onChange={(e) => setCurrentItem({ ...currentItem, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Alamat *</label>
                  <textarea
                    name="address"
                    required
                    value={currentItem.address || ""}
                    onChange={(e) => setCurrentItem({ ...currentItem, address: e.target.value })}
                    rows="3"
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2">Harga per Bulan *</label>
                    <input
                      type="number"
                      required
                      value={currentItem.pricePerMonth || currentItem.pricePermonth || ""}
                      onChange={(e) => setCurrentItem({ ...currentItem, pricePermonth: e.target.value, pricePerMonth: e.target.value })}
                      className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2">Diskon (%)</label>
                    <input
                      type="number"
                      value={currentItem.discountPercent || ""}
                      onChange={(e) => setCurrentItem({ ...currentItem, discountPercent: e.target.value })}
                      min="0"
                      max="100"
                      className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Gender *</label>
                  <select
                    required
                    value={currentItem.gender || ""}
                    onChange={(e) => setCurrentItem({ ...currentItem, gender: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    <option value="">Pilih Gender</option>
                    <option value="male">Pria</option>
                    <option value="female">Wanita</option>
                    <option value="all">Campur</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Kampus *</label>
                  <select
                    required
                    value={currentItem.kampus || ""}
                    onChange={(e) => setCurrentItem({ ...currentItem, kampus: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    <option value="">Pilih Kampus</option>
                    {kampusList.map(k => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Kota *</label>
                  <select
                    required
                    value={currentItem.kota || ""}
                    onChange={(e) => setCurrentItem({ ...currentItem, kota: e.target.value })}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    <option value="">Pilih Kota</option>
                    {kotaList.map(k => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Periode Pembayaran *</label>
                  <div className="flex gap-4">
                    {kalenderList.map(k => (
                      <label key={k} className="flex items-center">
                        <input
                          type="radio"
                          name="kalender"
                          value={k}
                          checked={currentItem.kalender === k}
                          onChange={(e) => setCurrentItem({ ...currentItem, kalender: e.target.value })}
                          className="mr-2"
                        />
                        {k.charAt(0).toUpperCase() + k.slice(1)}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Gambar Baru (Opsional)</label>
                  <input
                    type="file"
                    multiple
                    accept="image/png, image/jpeg, image/jpg"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        const filesArray = Array.from(e.target.files);
                        if (filesArray.length > 10) {
                          alert("Maksimal 10 gambar");
                          return;
                        }
                        const previews = filesArray.map(file => URL.createObjectURL(file));
                        setImagePreviews(previews);
                        setCurrentItem({ ...currentItem, newImages: filesArray });
                      }
                    }}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                  {imagePreviews.length > 0 && (
                    <div className="mt-2 grid grid-cols-5 gap-2">
                      {imagePreviews.map((preview, idx) => (
                        <img
                          key={idx}
                          src={preview}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-20 object-cover rounded"
                        />
                      ))}
                    </div>
                  )}
                </div>
                {/* <div>
                  <label className="block text-gray-700 mb-2">Fasilitas * (Min 3, Max 100)</label>
                  {(currentItem.facilities || []).map((facility, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={facility || ""}
                        onChange={(e) => handleEditFacilityChange(index, e.target.value)}
                        placeholder={`Fasilitas ${index + 1}`}
                        className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                      {(currentItem.facilities || []).length > 3 && (
                        <button
                          type="button"
                          onClick={() => removeEditFacilityField(index)}
                          className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  ))}
                  {(currentItem.facilities || []).length < 100 && (
                    <button
                      type="button"
                      onClick={addEditFacilityField}
                      className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 mt-2"
                    >
                      Tambah Fasilitas
                    </button>
                  )}
                </div> */}
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && itemToDelete && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 overflow-y-auto p-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-md my-8">
            <h2 className="text-xl font-bold text-red-600 mb-4">
              Hapus Kost ❌
            </h2>
            <p className="text-gray-700 mb-4">
              Apakah Anda yakin ingin menghapus kost{" "}
              <span className="font-semibold">{itemToDelete.name}</span>? Data yang dihapus tidak dapat dikembalikan.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
