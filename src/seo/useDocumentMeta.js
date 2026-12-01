import { useEffect } from "react";
import { jsonForScript } from "./meta.js";

function setTag(selector, create, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const metaByName = (name) => () => {
  const el = document.createElement("meta");
  el.setAttribute("name", name);
  return el;
};

const metaByProperty = (property) => () => {
  const el = document.createElement("meta");
  el.setAttribute("property", property);
  return el;
};

/**
 * Mantiene el <head> al día al navegar dentro de la tienda (título,
 * descripción, canónica, Open Graph y datos estructurados). Google ejecuta
 * JavaScript, así que también ve estos cambios.
 */
export default function useDocumentMeta(meta) {
  const { title, description, canonical, image, type, robots, jsonLd } = meta;
  const ld = jsonLd.length ? jsonForScript(jsonLd) : "";

  useEffect(() => {
    document.title = title;
    const names = { description, robots };
    for (const [name, value] of Object.entries(names)) {
      setTag(`meta[name="${name}"]`, metaByName(name), "content", value);
    }
    setTag(
      'link[rel="canonical"]',
      () => {
        const el = document.createElement("link");
        el.setAttribute("rel", "canonical");
        return el;
      },
      "href",
      canonical,
    );
    const og = {
      "og:type": type,
      "og:title": title,
      "og:description": description,
      "og:url": canonical,
      "og:image": image,
    };
    for (const [property, value] of Object.entries(og)) {
      setTag(`meta[property="${property}"]`, metaByProperty(property), "content", value);
    }
    const twitter = {
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
    };
    for (const [name, value] of Object.entries(twitter)) {
      setTag(`meta[name="${name}"]`, metaByName(name), "content", value);
    }

    let script = document.getElementById("ld-json");
    if (!ld) {
      script?.remove();
    } else {
      if (!script) {
        script = document.createElement("script");
        script.type = "application/ld+json";
        script.id = "ld-json";
        document.head.appendChild(script);
      }
      script.textContent = ld;
    }
  }, [title, description, canonical, image, type, robots, ld]);
}
