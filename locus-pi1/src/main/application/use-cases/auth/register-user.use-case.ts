import { randomUUID } from "crypto";
import { IUserRepository } from "../../../domain/repositories/user.repository";
import { IPasswordHasher } from "../../../domain/repositories/password-hasher";
import { User } from "../../../domain/entities/user.entity";

export interface RegisterUserDTO {
  nome: string;
  email: string;
  senha: string;
  perguntaSeguranca: string;
  respostaSeguranca: string;
}

export class RegisterUser {
  constructor(
    private userRepository: IUserRepository,
    private passwordHasher: IPasswordHasher
  ) {}

  async execute(dto: RegisterUserDTO): Promise<Omit<User, "senhaHash" | "respostaHash">> {
    const nome = typeof dto?.nome === "string" ? dto.nome.trim() : "";
    const emailNormalizado = typeof dto?.email === "string" ? dto.email.trim().toLowerCase() : "";
    const senha = typeof dto?.senha === "string" ? dto.senha : "";
    const perguntaSeguranca = typeof dto?.perguntaSeguranca === "string" ? dto.perguntaSeguranca.trim() : "";
    const respostaNormalizada = typeof dto?.respostaSeguranca === "string" ? dto.respostaSeguranca.trim().toLowerCase() : "";

    if (!nome || !emailNormalizado || !senha || !perguntaSeguranca || !respostaNormalizada) {
      throw new Error("Todos os campos são obrigatórios.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
      throw new Error("Informe um e-mail válido.");
    }

    if (senha.trim().length < 6 || senha.length < 6) {
      throw new Error("A senha deve ter pelo menos 6 caracteres.");
    }

    const existingUser = await this.userRepository.findByEmail(emailNormalizado);
    if (existingUser) {
      throw new Error("Este email já está em uso.");
    }

    const senhaHash = await this.passwordHasher.hash(senha);
    const respostaHash = await this.passwordHasher.hash(respostaNormalizada);

    const now = Date.now();

    const newUser: User = {
      id: randomUUID(),
      nome,
      email: emailNormalizado, // Utiliza o e-mail normalizado
      senhaHash,
      perguntaSeguranca,
      respostaHash,
      criadoEm: now,
      atualizadoEm: now,
    };

    const createdUser = await this.userRepository.create(newUser);

    const { senhaHash: _, respostaHash: __, ...userSemDadosSensiveis } = createdUser;
    return userSemDadosSensiveis;
  }
}