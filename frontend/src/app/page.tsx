"use client"

import { useRef } from "react";
import Image from "next/image";
import Navbar from "@/components/Navigasi/navbar";
import Hero from "@/components/Hero/hero";
import Liked from "@/components/Liked/liked";
import CardGrid from "@/components/Card/cardGrid";
import Footer from "@/components/Footer/footer";


export default function Home() {
  const targetRef = useRef(null);
  return (
    <main className="scroll-smooth">
      <Navbar />
      <Hero targetRef={targetRef} />
      {/* <Liked /> */}
      <CardGrid targetRef={targetRef} />
      <Footer />
    </main>
  );
}
