/**
 * Seed inicial: cria a empresa Progene como empresa #1.
 * Rode com: npx tsx prisma/seed-empresa.ts
 *
 * Preencha EMPRESA_EMAIL e EMPRESA_SENHA antes de executar,
 * ou defina via variáveis de ambiente.
 */

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/index.js";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const EMPRESA_EMAIL = process.env.EMPRESA_EMAIL ?? "admin@progene.com.br";
const EMPRESA_SENHA = process.env.EMPRESA_SENHA ?? "Progene@2025";

async function main() {
  const existe = await prisma.empresa.findUnique({ where: { email: EMPRESA_EMAIL } });
  if (existe) {
    console.log(`✅ Empresa já existe (id=${existe.id}, email=${existe.email}). Nada a fazer.`);
    return;
  }

  const senhaHash = await bcrypt.hash(EMPRESA_SENHA, 12);

  const empresa = await prisma.empresa.create({
    data: {
      id: 1, // força id=1 para que os dados existentes (empresaId DEFAULT 1) sejam vinculados
      nome: "Progene Reprodução Bovina",
      razaoSocial: "Progene",
      email: EMPRESA_EMAIL,
      senhaHash,
      ativo: true,
      isAdmin: true,
      plano: "STANDARD",
    },
  });

  console.log(`✅ Empresa criada: ${empresa.nome} (id=${empresa.id})`);
  console.log(`   E-mail: ${EMPRESA_EMAIL}`);
  console.log(`   Senha:  ${EMPRESA_SENHA}`);
  console.log(`\n⚠️  Troque a senha no primeiro login!`);
}

main()
  .catch((e) => { console.error("❌ Erro:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
