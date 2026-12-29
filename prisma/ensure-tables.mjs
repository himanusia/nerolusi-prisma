import { spawnSync } from "node:child_process";

const FILES = [
  "prisma/ensure-free-tryout.sql",
  "prisma/rename-lbi-subject.sql",
  "prisma/ensure-major-detail.sql",
  "prisma/set-package-price.sql",
];

const run = (file) =>
  spawnSync(
    process.execPath,
    [
      "node_modules/prisma/build/index.js",
      "db",
      "execute",
      "--file",
      file,
      "--schema",
      "prisma/schema.prisma",
    ],
    { stdio: "inherit" },
  ).status === 0;

// Database Neon bisa sedang "tidur", jadi dicoba beberapa kali.
// Kalau tetap gagal, build dibatalkan dan website memakai versi sebelumnya.
for (const file of FILES) {
  let done = false;
  for (let attempt = 1; attempt <= 5 && !done; attempt++) {
    done = run(file);
    if (!done) {
      console.error(`Gagal menjalankan ${file} (percobaan ${attempt}/5)`);
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
  if (!done) process.exit(1);
}
