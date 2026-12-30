import { Controller, Get, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { Perfil } from "../users/user.entity";

@Controller("financeiro")
export class FinanceiroController {
  @Get("teste")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Perfil.ADMIN)
  teste() {
    return { message: "Acesso autorizado ao módulo financeiro" };
  }
}
