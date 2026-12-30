import { Transform } from "class-transformer";
import {
  IsEmail,
  IsEnum,
  IsString,
  MinLength,
  MaxLength,
} from "class-validator";
import { Perfil } from "../user.entity";

export class CreateUserDto {
  @IsString()
  @MaxLength(120)
  nome: string;

  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  senha: string;

  @IsEnum(Perfil)
  perfil: Perfil;
}
