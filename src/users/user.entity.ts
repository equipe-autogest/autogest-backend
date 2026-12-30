import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

export enum Perfil {
  ADMIN = "ADMIN",
  ATENDENTE = "ATENDENTE",
  MECANICO = "MECANICO",
  CLIENTE = "CLIENTE",
}

@Entity("usuarios")
export class Usuario {
  @PrimaryGeneratedColumn("uuid")
  id_usuario: string;

  @Column({ type: "varchar", length: 120 })
  nome: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email: string;

  @Column({ type: "varchar", length: 255, select: false })
  senha_hash: string;

  @Column({ type: "enum", enum: Perfil })
  perfil: Perfil;

  @Column({ type: "boolean", default: true })
  ativo: boolean;

  @CreateDateColumn({ type: "timestamptz", name: "criado_em" })
  criado_em: Date;

  @Column({ type: "varchar", length: 64, nullable: true, select: false })
  token_redefinicao_hash: string | null;

  @Column({ type: "timestamptz", nullable: true, select: false })
  token_redefinicao_expira_em: Date | null;
}

export type UsuarioPublico = Pick<
  Usuario,
  "id_usuario" | "nome" | "email" | "perfil" | "ativo" | "criado_em"
>;
