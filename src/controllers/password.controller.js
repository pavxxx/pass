const crypto = require("crypto");
const { readDB, writeDB, generateId } = require("../config/db");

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

exports.storePassword = (req, res) => {
  try {
    const { site, username, password } = req.body;
    if (!site || !password) {
      return res.status(400).json({ msg: "Site and password are required" });
    }

    const encrypted = encrypt(password);
    const db = readDB();

    const entry = {
      _id: generateId(),
      userId: req.user.id,
      site,
      username: username || "",
      encryptedPassword: encrypted
    };

    db.passwords.push(entry);
    writeDB(db);

    res.json({ msg: "Password stored securely", id: entry._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getPasswords = (req, res) => {
  try {
    const db = readDB();
    const userPasswords = db.passwords.filter(p => p.userId === req.user.id);

    const result = userPasswords.map(item => ({
      id: item._id,
      site: item.site,
      username: item.username || "",
      password: decrypt(item.encryptedPassword)
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.deletePassword = (req, res) => {
  try {
    const db = readDB();
    const index = db.passwords.findIndex(
      p => p._id === req.params.id && p.userId === req.user.id
    );

    if (index === -1) return res.status(404).json({ msg: "Not found" });

    db.passwords.splice(index, 1);
    writeDB(db);

    res.json({ msg: "Deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};
