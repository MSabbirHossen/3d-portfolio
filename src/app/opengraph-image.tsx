import { ImageResponse } from "next/og";
import { profileService } from "@/features/profile/service";

export const alt = "Md. Sabbir Hossen, Junior MERN Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const profile = await profileService.getProfile();
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#09090f",
        color: "#f7f7fb",
      }}
    >
      <div style={{ fontSize: 88, lineHeight: 1.05, letterSpacing: -3, maxWidth: 960 }}>
        I build web apps from the screen to the database
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
        <span>{profile.name}</span>
        <span style={{ color: "#c4b5fd" }}>{profile.title}</span>
      </div>
    </div>,
    size,
  );
}
