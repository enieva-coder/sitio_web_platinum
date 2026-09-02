'use strict';
const L = require('./_lib');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Método no permitido.' });
  let body;
  try { body = await L.readJsonBody(req); }
  catch (e) { return L.send(res, 400, { error: 'Solicitud inválida.' }); }

  if (L.sha256(body.password || '') !== L.passHash()) {
    return L.send(res, 401, { error: 'Clave incorrecta.' });
  }
  // Sin store conectado se puede entrar, pero no guardar: que el editor
  // lo sepa desde el login en vez de fallar recién al publicar.
  L.send(res, 200, {
    token: L.sign({ exp: Date.now() + L.TOKEN_TTL }),
    readOnly: !L.hasStore()
  });
};
