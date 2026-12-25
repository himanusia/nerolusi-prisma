import { spawnSync } from "node:child_process";

// Database Neon bisa sedang "tidur", jadi dicoba beberapa kali.
// Kalau tetap gagal, build dibatalkan dan website memakai versi sebelumnya.
for (let attempt = 1; attempt <= 5; attempt++) {
  const { status } = spawnSync(
    process.execPath,
    [
      "node_modules/prisma/build/index.js",
      "db",
      "execute",
      "--file",
      "prisma/ensure-free-tryout.sql",
      "--schema",
      "prisma/schema.prisma",
    ],
    { stdio: "inherit" },
  );
  if (status === 0) process.exit(0);
  console.error(`Gagal menyiapkan tabel (percobaan ${attempt}/5)`);
  await new Promise((resolve) => setTimeout(resolve, 5000));
}
process.exit(1);
