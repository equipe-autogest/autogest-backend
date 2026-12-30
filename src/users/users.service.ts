import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import * as bcrypt from "bcrypt";
import { Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { Usuario, UsuarioPublico } from "./user.entity";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usersRepository: Repository<Usuario>,
  ) {}

  async create(dto: CreateUserDto): Promise<UsuarioPublico> {
    const user = this.usersRepository.create({
      nome: dto.nome,
      email: dto.email,
      senha_hash: await bcrypt.hash(dto.senha, 12),
      perfil: dto.perfil,
    });

    try {
      return this.toPublico(await this.usersRepository.save(user));
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException("Já existe um usuário com este e-mail");
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    return this.usersRepository
      .createQueryBuilder("usuario")
      .addSelect("usuario.senha_hash")
      .where("usuario.email = :email", { email })
      .getOne();
  }

  async findForPasswordReset(email: string): Promise<Usuario | null> {
    return this.usersRepository
      .createQueryBuilder("usuario")
      .addSelect("usuario.token_redefinicao_hash")
      .addSelect("usuario.token_redefinicao_expira_em")
      .where("usuario.email = :email", { email })
      .getOne();
  }

  async findByResetTokenHash(tokenHash: string): Promise<Usuario | null> {
    return this.usersRepository
      .createQueryBuilder("usuario")
      .addSelect("usuario.token_redefinicao_hash")
      .addSelect("usuario.token_redefinicao_expira_em")
      .where("usuario.token_redefinicao_hash = :tokenHash", { tokenHash })
      .getOne();
  }

  async save(user: Usuario): Promise<Usuario> {
    return this.usersRepository.save(user);
  }

  async getPublicById(id: string): Promise<UsuarioPublico> {
    const user = await this.usersRepository.findOneBy({ id_usuario: id });
    if (!user || !user.ativo) {
      throw new NotFoundException("Usuário não encontrado");
    }
    return this.toPublico(user);
  }

  async findActiveById(id: string): Promise<UsuarioPublico | null> {
    const user = await this.usersRepository.findOneBy({
      id_usuario: id,
      ativo: true,
    });
    return user ? this.toPublico(user) : null;
  }

  toPublico(user: Usuario): UsuarioPublico {
    const { id_usuario, nome, email, perfil, ativo, criado_em } = user;
    return { id_usuario, nome, email, perfil, ativo, criado_em };
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    );
  }
}
