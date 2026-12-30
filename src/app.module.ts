import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "./auth/auth.module";
import { FinanceiroModule } from "./financeiro/financeiro.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "postgres" as const,
        host: config.getOrThrow<string>("DB_HOST"),
        port: config.get<number>("DB_PORT", 5432),
        username: config.getOrThrow<string>("DB_USERNAME"),
        password: config.getOrThrow<string>("DB_PASSWORD"),
        database: config.getOrThrow<string>("DB_DATABASE"),
        autoLoadEntities: true,
        synchronize: config.get<string>("DB_SYNCHRONIZE") === "true",
      }),
    }),
    UsersModule,
    AuthModule,
    FinanceiroModule,
  ],
})
export class AppModule {}
