-- CreateTable
CREATE TABLE "Cliente" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "fazenda" TEXT,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Doadora" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rgd" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "raca" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Touro" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rgd" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "raca" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "SessaoPive" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dataOpu" DATETIME NOT NULL,
    "doadoraId" INTEGER NOT NULL,
    "touroId" INTEGER NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "oocitosviaveis" INTEGER NOT NULL,
    "oocitosCiv" INTEGER NOT NULL,
    "embProduzidos" INTEGER NOT NULL,
    "embEnviadosCampo" INTEGER NOT NULL,
    "te" INTEGER NOT NULL,
    "vt" INTEGER NOT NULL,
    "dt" INTEGER NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SessaoPive_doadoraId_fkey" FOREIGN KEY ("doadoraId") REFERENCES "Doadora" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SessaoPive_touroId_fkey" FOREIGN KEY ("touroId") REFERENCES "Touro" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SessaoPive_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Faturamento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "data" DATETIME NOT NULL,
    "fazenda" TEXT NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "produto" TEXT NOT NULL,
    "numUnidades" INTEGER NOT NULL,
    "valorUnitario" REAL NOT NULL,
    "vencimento" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'A_VENCER',
    "dataPagamento" DATETIME,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Faturamento_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Despesa" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "data" DATETIME NOT NULL,
    "centroCusto" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "numUnidades" INTEGER NOT NULL,
    "valorUnitario" REAL NOT NULL,
    "vencimento" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'A_PAGAR',
    "dataPagamento" DATETIME,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "Doadora_rgd_key" ON "Doadora"("rgd");

-- CreateIndex
CREATE UNIQUE INDEX "Touro_rgd_key" ON "Touro"("rgd");
