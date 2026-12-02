import React, { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import TopBar from "./components/TopBar";
import ScrollProgress from "./components/ScrollProgress";
import Hero from "./components/Hero";
import Work from "./components/Work";
import Experience from "./components/Experience";
import About from "./components/About";
import Practice from "./components/Practice";
import Skills from "./components/Skills";
import Education from "./components/Education";
import Achievements from "./components/Achievements";
import HandNote from "./components/HandNote";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

import useScrollProgress from "./hooks/useScrollProgress";

import "./App.css";
import "./styles/Global.css";

function App() {
  const { pathname } = useLocation();
  const prog = useScrollProgress();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="root App">
      <TopBar />
      <ScrollProgress value={prog} />

      <main id="top">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Hero />
                <Work />
                <Experience />
                <About />
                <Practice />
                <Skills />
                <Education />
                <Achievements />
                <HandNote />
                <Contact />
              </>
            }
          />
        </Routes>
      </main>

      <Footer progress={prog} />
    </div>
  );
}

export default App;
