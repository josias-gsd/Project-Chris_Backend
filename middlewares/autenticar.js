import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const auth = (req, res, next) => {
  const token = req.headers.authorization;
  console.log("aqui esta o token:", token);
  console.log("JWT_SECRET:", JWT_SECRET);
  if (!token || token === "Bearer null") {
    console.log("entrou no auth");
    return res.status(400).json({ message: "Acesso Negado" });
  }
  try {
    const decoded = jwt.verify(token.replace("Bearer ", ""), JWT_SECRET);
    console.log("token decodificado:", decoded);
    req.userID = decoded.id;
    console.log("decoded_role:", decoded.role);
    req.userRole = decoded.role;

    next();
  } catch (error) {
    return res.status(500).json({ message: "Erro no Servidor" });
  }
};
export default auth;
