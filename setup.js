// Script de inicialização — preserva banco existente; substitui se schema desatualizado
const fs   = require("fs");
const path = require("path");

const dbTemplate = process.argv[2]; // dev.db incluído no ZIP
const dataDir    = process.argv[3]; // %LOCALAPPDATA%\ProgenePIVE

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "dev.db");

function contemTabela(arquivo, nomeTabela) {
  // Lê os primeiros 64 KB do SQLite — suficiente para encontrar o schema
  try {
    const fd  = fs.openSync(arquivo, "r");
    const buf = Buffer.alloc(65536);
    fs.readSync(fd, buf, 0, 65536, 0);
    fs.closeSync(fd);
    return buf.toString("utf8").includes(nomeTabela);
  } catch {
    return false;
  }
}

if (!fs.existsSync(dbPath)) {
  fs.copyFileSync(dbTemplate, dbPath);
  process.stderr.write("Banco de dados criado.\n");
} else if (!contemTabela(dbPath, "Empresa")) {
  // Banco antigo (sem tabela Empresa) — faz backup e instala versão nova
  const bak = dbPath + ".bak";
  try { fs.copyFileSync(dbPath, bak); } catch { /* ignora */ }
  fs.copyFileSync(dbTemplate, dbPath);
  process.stderr.write("Banco atualizado para nova versao (backup salvo em dev.db.bak).\n");
} else {
  process.stderr.write("Banco de dados existente preservado.\n");
}

// Saída: DATABASE_URL para o Prisma (file:C:/... funciona no Windows)
process.stdout.write("file:" + dbPath.replace(/\\/g, "/"));
