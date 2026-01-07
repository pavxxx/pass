const crypto = require("crypto");
const Password = require("../models/password.js");

const algorithm = "aes-256-cbc";
const key = Buffer.from(process.env.ENCRYPTION_KEY);

function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

function decrypt(text) {
  const [ivHex, encryptedHex] = text.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const encryptedText = Buffer.from(encryptedHex, "hex");
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

exports.storePassword = async (req, res) => {
  const encrypted = encrypt(req.body.password);

  await Password.create({
    userId: req.user.id,
    site: req.body.site,
    encryptedPassword: encrypted
  });

  res.json({ msg: "Password stored securely" });
};

exports.getPasswords = async (req, res) => {
  const data = await Password.find({ userId: req.user.id });

  const result = data.map(item => ({
    site: item.site,
    password: decrypt(item.encryptedPassword)
  }));

  res.json(result);
};
