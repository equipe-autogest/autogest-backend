import { Module } from "@nestjs/common";
import { UsersModule } from "../users/users.module";
import { FinanceiroController } from "./financeiro.controller";

@Module({
  imports: [UsersModule],
  controllers: [FinanceiroController],
})
export class FinanceiroModule {}
