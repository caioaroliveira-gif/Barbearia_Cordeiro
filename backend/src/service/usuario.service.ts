import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import {
  NovoUsuario,
  AtualizarUsuario,
  LoginDados,
} from "../types/usuario.types.js";

export const usuarioService = {
  async create(dados: NovoUsuario) {
    const senhaCriptografada = await bcrypt.hash(dados.senha, 10);

    return usuarioRepository.create({
      ...dados,
      senha: senhaCriptografada,
    });
  },

  async login(dados: LoginDados) {
    const usuario = await usuarioRepository.findByEmail(dados.email);
    if (!usuario) {
      return null;
    }

    const senhaCorreta = await bcrypt.compare(dados.senha, usuario.senha);
    if (!senhaCorreta) {
      return null;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET não configurado no .env");
    }

    const token = jwt.sign(
      { id: usuario.id, tipo_acesso: usuario.tipo_acesso },
      secret,
      { expiresIn: "1d" },
    );

    const { senha, ...usuarioSemSenha } = usuario;
    return { usuario: usuarioSemSenha, token };
  },

  getAll(tipo_acesso?: string) {
    return usuarioRepository.findAll(tipo_acesso);
  },

  getById(id: string) {
    return usuarioRepository.findById(id);
  },

  getByEmail(email: string) {
    return usuarioRepository.findByEmail(email);
  },

  async update(id: string, dados: AtualizarUsuario) {
    const dadosParaAtualizar = { ...dados };

    if (dadosParaAtualizar.senha) {
      dadosParaAtualizar.senha = await bcrypt.hash(
        dadosParaAtualizar.senha,
        10,
      );
    }

    return usuarioRepository.update(id, dadosParaAtualizar);
  },

  delete(id: string) {
    return usuarioRepository.delete(id);
  },
};
