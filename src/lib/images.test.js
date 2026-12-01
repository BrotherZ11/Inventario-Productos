import { describe, expect, it } from "vitest";
import { amazonImage, productImageSources } from "./images.js";

const URL = "https://m.media-amazon.com/images/I/71IdA9isVAL._AC_SX679_.jpg";

describe("amazonImage", () => {
  it("cambia el tamaño de una foto de Amazon", () => {
    expect(amazonImage(URL, 300)).toBe(
      "https://m.media-amazon.com/images/I/71IdA9isVAL._AC_SL300_.jpg",
    );
    expect(amazonImage("https://m.media-amazon.com/images/I/81uz+tLwVML.png", 500)).toBe(
      "https://m.media-amazon.com/images/I/81uz+tLwVML._AC_SL500_.png",
    );
  });

  it("deja igual las fotos que no son de Amazon", () => {
    expect(amazonImage("https://example.com/a.jpg", 300)).toBe(
      "https://example.com/a.jpg",
    );
    expect(amazonImage("", 300)).toBe("");
  });
});

describe("productImageSources", () => {
  it("da una versión normal y otra para pantallas de alta densidad", () => {
    expect(productImageSources(URL, "card")).toEqual({
      src: "https://m.media-amazon.com/images/I/71IdA9isVAL._AC_SL300_.jpg",
      srcSet:
        "https://m.media-amazon.com/images/I/71IdA9isVAL._AC_SL300_.jpg 1x, https://m.media-amazon.com/images/I/71IdA9isVAL._AC_SL500_.jpg 2x",
    });
    expect(productImageSources("https://example.com/a.jpg")).toEqual({
      src: "https://example.com/a.jpg",
    });
  });
});
