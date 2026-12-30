import { Perfil } from "../users/user.entity";

export interface AuthenticatedUser {
  sub: string;
  email: string;
  perfil: Perfil;
}
