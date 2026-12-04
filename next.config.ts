import type { NextConfig } from "next";

// האתר מיוצא כקבצים סטטיים בלבד (אין שרת), ומתארח בחינם ב-Cloudflare Pages.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  // מזהה בנייה קבוע: קבצים שלא השתנו נשארים זהים בין גרסאות, כך שעדכון מעלה רק את מה שהשתנה.
  generateBuildId: async () => "the-brokers",
};

export default nextConfig;
