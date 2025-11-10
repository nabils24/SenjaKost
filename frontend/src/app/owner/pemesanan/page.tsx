"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navigasi/navbar";
import Footer from "@/components/Footer/footer";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const Transaksi = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [token, setToken] = useState("");
    const [updatingStatus, setUpdatingStatus] = useState(null); // Track which booking is being updated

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
        if (!token || !user) return;
        fetchBookings();
    }, [token, user]);

    const fetchBookings = async () => {
        try {
            const response = await fetch("http://localhost:5000/books/owner", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const result = await response.json();

            if (result.status && result.books) {
                setBookings(result.books);
            }
        } catch (error) {
            console.error("Gagal mengambil data transaksi:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (bookingId, newStatus) => {
        // Confirmation dialog
        const confirmMessage = newStatus === "accept"
            ? "Apakah Anda yakin ingin menerima booking ini?"
            : "Apakah Anda yakin ingin menolak booking ini?";

        if (!confirm(confirmMessage)) {
            return;
        }

        setUpdatingStatus(bookingId);

        try {
            const response = await fetch(`http://localhost:5000/books/status/${bookingId}`, {
                method: "PUT", // atau "PATCH" sesuai API Anda
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: newStatus }),
            });

            const result = await response.json();

            if (result.status || response.ok) {
                // Update local state
                setBookings(prevBookings =>
                    prevBookings.map(booking =>
                        booking.id === bookingId
                            ? { ...booking, status: newStatus }
                            : booking
                    )
                );

                alert(
                    newStatus === "accept"
                        ? "Booking berhasil diterima!"
                        : "Booking berhasil ditolak!"
                );

                // Optional: Refresh data from server
                // fetchBookings();
            } else {
                throw new Error(result.message || "Gagal mengupdate status");
            }
        } catch (error) {
            console.error("Error updating status:", error);
            alert("Gagal mengupdate status booking. Silakan coba lagi.");
        } finally {
            setUpdatingStatus(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const calculateTotalPrice = (booking) => {
        const pricePerMonth = booking.kos.pricePerMonth || 0;
        const months = booking.durationMonths || 0;
        const discount = booking.kos.discountPercent || 0;

        const subtotal = pricePerMonth * months;
        const discountAmount = (subtotal * discount) / 100;
        return subtotal - discountAmount;
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "pending":
                return "bg-yellow-100 text-yellow-800";
            case "accept":
            case "accepted":
                return "bg-green-100 text-green-800";
            case "reject":
            case "rejected":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const getStatusLabel = (status) => {
        switch (status?.toLowerCase()) {
            case "accept":
                return "Diterima";
            case "reject":
                return "Ditolak";
            case "pending":
                return "Menunggu";
            default:
                return status;
        }
    };

    const handleDownloadPDF = (booking) => {
        try {
            const doc = new jsPDF();

            const totalPrice = calculateTotalPrice(booking);
            const pricePerMonth = booking.kos.pricePerMonth || 0;
            const discountPercent = booking.kos.discountPercent || 0;
            const subtotal = pricePerMonth * booking.durationMonths;
            const discountAmount = (subtotal * discountPercent) / 100;

            // Header
            doc.setFontSize(20);
            doc.setTextColor(255, 152, 0); // Orange color
            doc.text("INVOICE BOOKING KOST", 105, 20, { align: "center" });

            // Line separator
            doc.setDrawColor(255, 152, 0); // Orange color
            doc.setLineWidth(0.5);
            doc.line(20, 25, 190, 25);

            // Booking Info
            doc.setFontSize(12);
            doc.setTextColor(0, 0, 0);
            doc.text(`Invoice #${booking.id}`, 20, 35);
            doc.text(`UUID: ${booking.uuid}`, 20, 42);
            doc.text(`Tanggal: ${formatDate(booking.createdAt)}`, 20, 49);

            // Customer Info
            doc.setFontSize(14);
            doc.setTextColor(255, 152, 0); // Orange color
            doc.text("Informasi Penyewa", 20, 62);

            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            doc.text(`Nama: ${booking.user.name}`, 20, 70);
            doc.text(`Email: ${booking.user.email}`, 20, 77);
            doc.text(`No. Telp: ${booking.user.phone}`, 20, 84);

            // Booking Details
            doc.setFontSize(14);
            doc.setTextColor(255, 152, 0); // Orange color
            doc.text("Detail Kost & Booking", 20, 97);

            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            doc.text(`Nama Kost: ${booking.kos.name}`, 20, 105);
            doc.text(`Alamat: ${booking.kos.address}`, 20, 112);
            doc.text(`Kota: ${booking.kos.kota}`, 20, 119);
            doc.text(`Kampus: ${booking.kos.kampus}`, 20, 126);
            doc.text(`Gender: ${booking.kos.gender === 'male' ? 'Putra' : 'Putri'}`, 20, 133);
            doc.text(`Periode Mulai: ${formatDate(booking.startDate)}`, 20, 140);
            doc.text(`Periode Berakhir: ${formatDate(booking.endDate)}`, 20, 147);
            doc.text(`Durasi: ${booking.durationMonths} bulan`, 20, 154);
            doc.text(`Metode Pembayaran: ${booking.payment.toUpperCase()}`, 20, 161);

            // Payment Details Table
            const tableData = [
                ["Harga per Bulan", formatCurrency(pricePerMonth)],
                ["Jumlah Bulan", `${booking.durationMonths} bulan`],
                ["Subtotal", formatCurrency(subtotal)],
            ];

            if (discountPercent > 0) {
                tableData.push(["Diskon", `${discountPercent}% (${formatCurrency(discountAmount)})`]);
            }

            tableData.push(["Total Pembayaran", formatCurrency(totalPrice)]);

            // Use autoTable with doc
            autoTable(doc, {
                startY: 170,
                head: [["Keterangan", "Jumlah"]],
                body: tableData,
                theme: "striped",
                headStyles: {
                    fillColor: [255, 152, 0], // Orange color
                    textColor: [255, 255, 255],
                    fontSize: 11,
                    fontStyle: "bold",
                },
                bodyStyles: {
                    fontSize: 10,
                },
                columnStyles: {
                    0: { cellWidth: 100 },
                    1: { cellWidth: 70, halign: "right" },
                },
            });

            // Status
            const finalY = doc.lastAutoTable.finalY || 170;
            doc.setFontSize(12);
            doc.setTextColor(255, 152, 0); // Orange color
            doc.text(`Status Booking: ${getStatusLabel(booking.status).toUpperCase()}`, 20, finalY + 15);

            // Footer
            doc.setFontSize(9);
            doc.setTextColor(128, 128, 128);
            doc.text("Terima kasih atas kepercayaan Anda!", 105, finalY + 30, { align: "center" });
            doc.text("Untuk informasi lebih lanjut, silakan hubungi pemilik kost", 105, finalY + 36, { align: "center" });

            // Save PDF
            doc.save(`Invoice_Booking_${booking.id}_${new Date().getTime()}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Gagal membuat PDF. Silakan coba lagi.");
        }
    };

    return (
        <>

            <div className="container bg-orange-50 min-h-screen mx-auto px-6 py-8">
                <h1 className="text-4xl font-bold text-orange-600 mb-6 text-center">
                    Daftar Transaksi Booking Kost 🏠
                </h1>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-600"></div>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <p className="text-xl text-gray-600">Belum ada transaksi booking.</p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {bookings.map((booking) => {
                            const totalPrice = calculateTotalPrice(booking);
                            const isPending = booking.status?.toLowerCase() === "pending";
                            const isUpdating = updatingStatus === booking.id;

                            return (
                                <div
                                    key={booking.id}
                                    className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-orange-500"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h2 className="text-2xl font-bold text-orange-600 mb-2">
                                                Booking #{booking.id} 🎉
                                            </h2>
                                            <p className="text-gray-700">
                                                Penyewa:{" "}
                                                <span className="font-medium">
                                                    {booking.user.name}
                                                </span>
                                            </p>
                                            <p className="text-gray-600 text-sm">
                                                {booking.user.email}
                                            </p>
                                            <p className="text-gray-600 text-sm">
                                                📱 {booking.user.phone}
                                            </p>
                                        </div>
                                        <span
                                            className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                                                booking.status
                                            )}`}
                                        >
                                            {getStatusLabel(booking.status)}
                                        </span>
                                    </div>

                                    <div className="mb-4 p-4 bg-orange-50 rounded-lg">
                                        <h3 className="text-lg font-semibold text-orange-600 mb-2">
                                            📍 Detail Kost
                                        </h3>
                                        <p className="text-gray-800 font-medium text-lg">
                                            {booking.kos.name}
                                        </p>
                                        <p className="text-gray-600 text-sm">
                                            {booking.kos.address}
                                        </p>
                                        <div className="flex gap-4 mt-2 text-sm">
                                            <span className="text-gray-600">
                                                🏙️ {booking.kos.kota}
                                            </span>
                                            <span className="text-gray-600">
                                                🎓 {booking.kos.kampus}
                                            </span>
                                            <span className="text-gray-600">
                                                {booking.kos.gender === 'male' ? '👨 Putra' : '👩 Putri'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                                        <div className="p-3 bg-gray-50 rounded">
                                            <p className="text-sm text-gray-600">Periode Mulai</p>
                                            <p className="font-semibold text-gray-800">
                                                {formatDate(booking.startDate)}
                                            </p>
                                        </div>
                                        <div className="p-3 bg-gray-50 rounded">
                                            <p className="text-sm text-gray-600">Periode Berakhir</p>
                                            <p className="font-semibold text-gray-800">
                                                {formatDate(booking.endDate)}
                                            </p>
                                        </div>
                                        <div className="p-3 bg-gray-50 rounded">
                                            <p className="text-sm text-gray-600">Durasi</p>
                                            <p className="font-semibold text-gray-800">
                                                {booking.durationMonths} bulan
                                            </p>
                                        </div>
                                        <div className="p-3 bg-gray-50 rounded">
                                            <p className="text-sm text-gray-600">Harga per Bulan</p>
                                            <p className="font-semibold text-gray-800">
                                                {formatCurrency(booking.kos.pricePerMonth)}
                                            </p>
                                        </div>
                                    </div>

                                    {booking.kos.discountPercent > 0 && (
                                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                                            <p className="text-green-700 font-medium">
                                                🎉 Diskon {booking.kos.discountPercent}% diterapkan!
                                            </p>
                                        </div>
                                    )}

                                    {/* Status Pending Alert */}
                                    {isPending && (
                                        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-300 rounded-lg">
                                            <p className="text-yellow-800 font-medium">
                                                ⏳ Booking ini menunggu konfirmasi Anda!
                                            </p>
                                        </div>
                                    )}

                                    <div className="pt-4 border-t border-gray-200">
                                        <div className="flex justify-between items-center mb-4">
                                            <div>
                                                <p className="text-sm text-gray-600">Total Pembayaran</p>
                                                <p className="text-2xl font-bold text-orange-600">
                                                    {formatCurrency(totalPrice)}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Pembayaran: {booking.payment.toUpperCase()}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDownloadPDF(booking)}
                                                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-md font-medium transition-colors flex items-center gap-2 shadow-md hover:shadow-lg"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="h-5 w-5"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                                Download Invoice PDF
                                            </button>
                                        </div>

                                        {/* Action Buttons for Pending Status */}
                                        {isPending && (
                                            <div className="flex gap-3 mt-4">
                                                <button
                                                    onClick={() => handleUpdateStatus(booking.id, "accept")}
                                                    disabled={isUpdating}
                                                    className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-md font-medium transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                                                >
                                                    {isUpdating ? (
                                                        <>
                                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                            Processing...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="h-5 w-5"
                                                                viewBox="0 0 20 20"
                                                                fill="currentColor"
                                                            >
                                                                <path
                                                                    fillRule="evenodd"
                                                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                                    clipRule="evenodd"
                                                                />
                                                            </svg>
                                                            Terima Booking
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateStatus(booking.id, "reject")}
                                                    disabled={isUpdating}
                                                    className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-md font-medium transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                                                >
                                                    {isUpdating ? (
                                                        <>
                                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                            Processing...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="h-5 w-5"
                                                                viewBox="0 0 20 20"
                                                                fill="currentColor"
                                                            >
                                                                <path
                                                                    fillRule="evenodd"
                                                                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                                                    clipRule="evenodd"
                                                                />
                                                            </svg>
                                                            Tolak Booking
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

        </>
    );
};

export default Transaksi;