import fs from "node:fs";
import path from "node:path";
import { HomeClient } from "@/components/home/HomeClient";

export default function HomePage() {
  const hasAvatar = fs.existsSync(
    path.join(process.cwd(), "public", "avatar.jpg")
  );

  return <HomeClient hasAvatar={hasAvatar} />;
}
