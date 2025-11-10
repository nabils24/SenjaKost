"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null); // To store user info
  const router = useRouter();

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser.data); // Set the user object directly from sessionStorage
    }
  }, []); // Only run once on mount

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    setUser(null);
    router.push("/");
  };

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="font-bold text-xl text-slate-800">
          SenjaKost
        </Link>

        <div className="hidden md:flex gap-4 items-center">


          {/* Conditionally render dashboard link based on user role */}
          {user ? (
            <>
              {user.role === "society" ? (
                <><Link href="/pesanan" className="hover:underline">
                  Lihat Kost
                </Link><Link href="/pemesanan" className="hover:underline">
                    Lihat Pesanan Saya
                  </Link>
                  <Link href="/profil" className="hover:underline">
                    Profil
                  </Link></>
              ) : user.role === "owner" ? (
                <Link href="/owner/dashboard" className="hover:underline">
                  Dashboard Owner
                </Link>
              ) : null}
            </>
          ) : null}

          {/* If not logged in, show login button */}
          {!user ? (
            <Link
              href="/auth/masuk"
              className="bg-orange-500 text-white px-3 py-1 rounded hover:bg-orange-600 transition"
            >
              Login
            </Link>
          ) : (
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
            >
              Logout
            </button>
          )}
        </div>

        <div className="md:hidden">
          <button onClick={() => setOpen(!open)} className="p-2 text-2xl">
            ☰
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white px-4 pb-4">
          <Link href="/rooms" className="block py-2 hover:underline">
            Kost tersedia
          </Link>

          {/* Conditionally render dashboard link for mobile view */}
          {user ? (
            <>
              {user.role === "society" ? (
                <Link href="/user/dashboard" className="block py-2 hover:underline">
                  Dashboard Society
                </Link>
              ) : user.role === "owner" ? (
                <Link href="/owner/dashboard" className="block py-2 hover:underline">
                  Dashboard Owner
                </Link>
              ) : null}
            </>
          ) : null}

          {!user ? (
            <Link href="/auth/masuk" className="block py-2 hover:underline">
              Login
            </Link>
          ) : (
            <button
              onClick={handleLogout}
              className="block py-2 text-red-500 hover:underline text-left w-full"
            >
              Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
