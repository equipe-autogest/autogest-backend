import "dotenv/config";
import * as bcrypt from "bcrypt";
import { DataSource } from "typeorm";
import { Perfil, Usuario } from "../users/user.entity";

const dataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? "autogest",
  password: process.env.DB_PASSWORD ?? "autogest_dev",
  database: process.env.DB_DATABASE ?? "autogest",
  entities: [Usuario],
  synchronize: process.env.DB_SYNCHRONIZE === "true",
});

const seedUsers = [
  {
    nome: "Administrador",
    email: "admin@autogest.local",
    perfil: Perfil.ADMIN,
  },
  {
    nome: "Atendente",
    email: "atendente@autogest.local",
    perfil: Perfil.ATENDENTE,
  },
  {
    nome: "Mecânico",
    email: "mecanico@autogest.local",
    perfil: Perfil.MECANICO,
  },
  { nome: "Cliente", email: "cliente@autogest.local", perfil: Perfil.CLIENTE },
];

async function seed() {
  await dataSource.initialize();
  try {
    const usersRepository = dataSource.getRepository(Usuario);
    const password = process.env.SEED_PASSWORD ?? "Autogest@123";
    const senha_hash = await bcrypt.hash(password, 12);

    for (const seedUser of seedUsers) {
      const existing = await usersRepository.findOneBy({
        email: seedUser.email,
      });
      if (existing) {
        console.info(`Usuário já cadastrado: ${seedUser.email}`);
        continue;
      }
      await usersRepository.save(
        usersRepository.create({ ...seedUser, senha_hash }),
      );
      console.info(`Usuário criado: ${seedUser.email}`);
    }
    console.info(
      "Seed concluído. Senha de teste está definida em SEED_PASSWORD.",
    );
  } finally {
    await dataSource.destroy();
  }
}

void seed().catch((error: unknown) => {
  console.error("Falha ao executar seed:", error);
  process.exitCode = 1;
});
