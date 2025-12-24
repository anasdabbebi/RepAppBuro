export function requireAuth(req, res, next) {
  const userId = req.header("x-user-id");
  const role = req.header("x-user-role");
  const username = req.header("x-user-username");
  const displayName = req.header("x-user-name");

  if (!userId || !role) {
    return res.status(401).json({ message: "Non authentifié" });
  }

  req.user = {
    id: userId,
    role,
    username: username || undefined,
    name: displayName || undefined,
  };

  next();
}

export function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    next();
  };
}
