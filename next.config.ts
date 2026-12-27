import type { NextConfig } from "next";

// Photos uploaded on /admin live in Supabase Storage (public "images" bucket).
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/images/**" }]
      : [],
  },
  // Urdu is the default language.
  async redirects() {
    return [{ source: "/", destination: "/ur", permanent: true }];
  },
};

export default nextConfig;
