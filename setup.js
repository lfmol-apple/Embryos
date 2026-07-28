// Script de inicialização — preserva banco de dados existente do usuário
const fs   = require("fs");
const path = require("path");

const dbTemplate = process.argv[2]; // caminho do dev.db incluído no ZIP
const dataDir    = process.argv[3]; // %LOCALAPPDATA%\ProgenePIVE

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "dev.db");

if (!fs.existsSync(dbPath)) {
  fs.copyFileSync(dbTemplate, dbPath);
  process.stderr.write("Banco de dados criado.\n");
} else {
  process.stderr.write("Banco de dados existente preservado.\n");
}

// Saída: URL do banco para o Prisma (file:C:/... funciona no Windows)
process.stdout.write("file:" + dbPath.replace(/\\/g, "/"));
