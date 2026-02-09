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

  const { user, pass } = req.body || {};
  if (!user || !pass) {
    return res.status(400).json({ ok: false, msg: "Faltan datos" });
  }

  const { data, error } = await supabase
    .from("users")
    .select("username,dni,nivel,pass_hash")
    .eq("username", user)
    .maybeSingle();

  if (error || !data) {
    return res.status(401).json({ ok: false, msg: "Credenciales incorrectas" });
  }

  // Soporte: si pass_hash es bcrypt ($2...), comparamos con bcrypt.
// Si alguien insertó un pass_hash "en claro" manualmente en la tabla (solo pruebas),
// hacemos comparación directa para no bloquear la demo.
let ok = false;
if (typeof data.pass_hash === "string" && data.pass_hash.startsWith("$2")) {
  ok = await bcrypt.compare(pass, data.pass_hash);
} else {
  ok = pass === data.pass_hash;
}

if (!ok) {
  return res.status(401).json({ ok: false, msg: "Credenciales incorrectas" });
}

  return res.json({
    ok: true,
    user: { nombre: data.username, dni: data.dni, nivel: data.nivel },
  });
}
