import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, msg: "Method not allowed" });
  }

  const { user, pass, dni } = req.body || {};
  if (!user || !pass) {
    return res.status(400).json({ ok: false, msg: "Faltan datos" });
  }

  const pass_hash = await bcrypt.hash(pass, 10);

  const { error } = await supabase
    .from("users")
    .insert([{ username: user, dni: dni || "", pass_hash, nivel: "Oro" }]);

  if (error) {
    // unique violation in Postgres
    if (error.code === "23505") {
      return res.status(409).json({ ok: false, msg: "Usuario ya existe" });
    }
    return res.status(500).json({ ok: false, msg: "Error registrando" });
  }

  return res.json({ ok: true });
}
