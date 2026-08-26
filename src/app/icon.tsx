import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<div style={{ alignItems: "center", background: "linear-gradient(145deg,#6366f1,#8b5cf6)", color: "white", display: "flex", fontSize: 190, fontWeight: 700, height: "100%", justifyContent: "center", letterSpacing: "-18px", width: "100%" }}>LM</div>, size);
}
