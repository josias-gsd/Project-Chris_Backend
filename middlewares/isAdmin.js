export default function isAdmin(req, res, next) {
  console.log("admin_token:", req.userRole);
  if (req.userRole !== "admin") {
    return res.status(403).json({ message: "Acesso negado (admin)" });
  }
  next();
}
