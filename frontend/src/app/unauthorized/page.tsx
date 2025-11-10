'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

export default function Page() {
    const router = useRouter();

    const handleBack = () => {
        
            router.push("/");
        
    };
    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-orange-100 to-amber-100 flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                <div className="card bg-base-100 shadow-2xl">
                    <div className="card-body items-center text-center p-8">
                        {/* Icon */}
                        <div className="relative mb-6">
                            <div className="absolute inset-0 bg-orange-500 opacity-20 blur-2xl rounded-full"></div>
                            <div className="relative bg-gradient-to-br from-orange-400 to-orange-600 rounded-full p-6">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-16 w-16 text-white"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* Error Code */}
                        <div className="badge badge-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white border-none mb-4 px-6 py-4">
                            403 - Unauthorized
                        </div>

                        {/* Title */}
                        <h1 className="text-3xl font-bold text-white-800 mb-3">
                            Akses Ditolak
                        </h1>

                        {/* Description */}
                        <p className="text-white-600 mb-8 leading-relaxed">
                            Maaf, Anda tidak memiliki izin untuk mengakses halaman ini.
                            Silakan hubungi administrator jika Anda merasa ini adalah kesalahan.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 w-full">
                            <button
                                onClick={handleBack}
                                className="btn bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-none flex-1"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-2"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                                    />
                                </svg>
                                Kembali ke Home
                            </button>


                        </div>

                        {/* Additional Help */}
                        <div className="divider text-gray-400 text-sm mt-6">atau</div>

                        <a
                            href="mailto:support@example.com"
                            className="link link-hover text-orange-600 font-medium"
                        >
                            Hubungi Support
                        </a>
                    </div>
                </div>

                {/* Footer Note */}
                <div className="text-center mt-6 text-sm text-gray-500">
                    <p>Error Code: 403 • Unauthorized Access</p>
                </div>
            </div>
        </div>
    );
}