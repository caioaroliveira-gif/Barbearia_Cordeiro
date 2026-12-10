import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { TipoAcesso } from "../types/usuario.types.js";

interface TokenPayload {
  id: string;
  tipo_acesso: TipoAcesso;
}

// Avisa ao TypeScript que o "req" agora pode carregar os dados do usuário logado
declare global {
  namespace Express {
    interface Request {
      usuario?: TokenPayload;
    }
  }
}

export function ensureAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ erro: "Token não informado." });
  }

  // O cabeçalho vem no formato: "Bearer eyJhbGciOi..."
  const partes = authHeader.split(" ");
  if (partes.length !== 2 || partes[0] !== "Bearer") {
    return res.status(401).json({ erro: "Formato do token inválido." });
  }

  const token = partes[1];
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res
      .status(500)
      .json({ erro: "JWT_SECRET não configurado no .env." });
  }

  try {
    const dados = jwt.verify(token as string, secret) as unknown as TokenPayload;
    req.usuario = {
      id: dados.id,
      tipo_acesso: dados.tipo_acesso,
    };

    return next();
  } catch {
    return res.status(401).json({ erro: "Token inválido ou expirado." });
  }
}

export function ensureRole(perfisPermitidos: TipoAcesso[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      return res.status(401).json({ erro: "Usuário não autenticado." });
    }

    if (!perfisPermitidos.includes(req.usuario.tipo_acesso)) {
      return res.status(403).json({
        erro: "Você não tem permissão para acessar este recurso.",
      });
    }

    return next();
  };
}
