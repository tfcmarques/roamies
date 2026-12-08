"use client";

import dynamic from "next/dynamic";

// MapLibre needs the browser
export const LazyMap = dynamic(() => import("./MapView"), { ssr: false });
