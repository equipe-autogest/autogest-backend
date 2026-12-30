import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { createHash, randomBytes } from "crypto";
import { UsersService } from "../users/users.service";
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
import { LoginDto } from "./dto/login.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (
      !user ||
      !user.ativo ||
      !(await bcrypt.compare(dto.senha, user.senha_hash))
    ) {
      throw new UnauthorizedException("E-mail ou senha inválidos");
    }

    const access_token = await this.jwtService.signAsync({
      sub: user.id_usuario,
      email: user.email,
      perfil: user.perfil,
    });

    return {
      access_token,
      usuario: this.usersService.toPublico(user),
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.usersService.findForPasswordReset(dto.email);
    if (user && user.ativo) {
      const token = randomBytes(32).toString("hex");
      user.token_redefinicao_hash = this.hashToken(token);
      user.token_redefinicao_expira_em = new Date(Date.now() + 60 * 60 * 1000);
      await this.usersService.save(user);

      if (this.config.get<string>("NODE_ENV") === "development") {
        const frontendUrl = this.config.get<string>(
          "FRONTEND_URL",
          "http://localhost:5173",
        );
        console.info(
          `Link de redefinição de senha (válido por 1 hora): ${frontendUrl}/reset-password?token=${token}`,
        );
      }
    }

    return {
      message:
        "Se existir uma conta para este e-mail, as instruções de redefinição serão enviadas.",
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.usersService.findByResetTokenHash(
      this.hashToken(dto.token),
    );
    if (
      !user ||
      !user.ativo ||
      !user.token_redefinicao_expira_em ||
      user.token_redefinicao_expira_em.getTime() <= Date.now()
    ) {
      throw new UnauthorizedException("Token inválido ou expirado");
    }

    user.senha_hash = await bcrypt.hash(dto.nova_senha, 12);
    user.token_redefinicao_hash = null;
    user.token_redefinicao_expira_em = null;
    await this.usersService.save(user);
    return { message: "Senha redefinida com sucesso" };
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
