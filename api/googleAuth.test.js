import { createVerify, generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createSignedJwt, serviceAccountFromEnv } from "./_lib/googleAuth.js";
import { valuesToRows } from "../src/lib/googleSheets.js";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const key = privateKey.export({ type: "pkcs8", format: "pem" });

describe("serviceAccountFromEnv", () => {
  it("lee la cuenta de servicio y repara los saltos de línea de la clave", () => {
    const account = serviceAccountFromEnv({
      GOOGLE_SERVICE_ACCOUNT_EMAIL: "lector@proyecto.iam.gserviceaccount.com",
      GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: key.replace(/\n/g, "\n"),
    });
    expect(account.email).toBe("lector@proyecto.iam.gserviceaccount.com");
    expect(account.key).toBe(key.trim());
  });

  it("sin configurar devuelve null (se usa la hoja pública)", () => {
    expect(serviceAccountFromEnv({})).toBeNull();
  });
});

describe("createSignedJwt", () => {
  it("firma un JWT válido para pedir acceso de solo lectura", () => {
    const jwt = createSignedJwt({ email: "lector@x.iam.gserviceaccount.com", key }, 1000);
    const [header, claims, signature] = jwt.split(".");
    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${header}.${claims}`);
    expect(verifier.verify(publicKey, signature, "base64url")).toBe(true);
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toEqual({
      iss: "lector@x.iam.gserviceaccount.com",
      scope: "https://www.googleapis.com/auth/spreadsheets.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: 1000,
      exp: 4600,
    });
  });
});

describe("valuesToRows", () => {
  it("convierte la respuesta de la API de Sheets en filas con cabeceras", () => {
    expect(
      valuesToRows([["ASIN", "Name ", "Precio Venta"], ["B01", "Cable", 12.5], ["B02"]]),
    ).toEqual([
      { ASIN: "B01", Name: "Cable", "Precio Venta": 12.5 },
      { ASIN: "B02", Name: "", "Precio Venta": "" },
    ]);
  });
});
