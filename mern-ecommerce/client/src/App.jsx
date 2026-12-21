import { useState } from "react";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import "./App.css";

function App() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-10 rounded-xl shadow-md text-center">
        <h1 className="text-3xl font-bold text-gray-900">MERN E-Commerce</h1>

        <p className="mt-3 text-gray-500">React + Vite + Tailwind CSS</p>

        <button className="mt-6 bg-black text-white px-6 py-3 rounded-lg">
          Setup Successful
        </button>
      </div>
    </div>
  );
}

export default App;
