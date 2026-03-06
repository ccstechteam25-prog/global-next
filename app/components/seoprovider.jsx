"use client";

import { createContext, useContext, useEffect, useState } from "react";

const SeoContext = createContext(null);

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  "http://localhost:4000";

export const SeoProvider = ({ children }) => {
  const [seo, setSeo] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/site/seo`)
      .then((res) => res.json())
      .then((data) => setSeo(data.data))
      .catch((err) => console.error("SEO API failed", err));
  }, []);

  return (
    <SeoContext.Provider value={seo}>
      {children}
    </SeoContext.Provider>
  );
};

export const useSeo = () => useContext(SeoContext);