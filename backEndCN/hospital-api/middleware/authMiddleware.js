const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

function requireDoctor(req, res, next) {
  const authorization = req.get("Authorization") || "";
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);

  if (!match) {
    return res.status(401).json({ message: "A Bearer token is required" });
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!mongoose.isObjectIdOrHexString(payload.doctorId)) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    req.doctorId = payload.doctorId;
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  next();
}

module.exports = requireDoctor;
