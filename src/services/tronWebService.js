import { TronWeb } from "tronweb";
import { config } from "../config/env";

const PUBLIC_NODE = "https://api.trongrid.io";

const buildNodes = () => {
  const raw = (config.LIST_TRONQL || "").trim();
  const nodes = [];

  if (raw) {
    raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((item) => {
        nodes.push(
          item.includes("://")
            ? item
            : "https://" + item + ".mainnet.tron.tronql.com/",
        );
      });
  }

  if (!nodes.includes(PUBLIC_NODE)) nodes.push(PUBLIC_NODE);

  return nodes;
};

let resolvedHost = null;
let resolvedHostPromise = null;

const probe = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(
      url.replace(/\/+$/, "") + "/wallet/getnowblock",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
        signal: controller.signal,
      },
    );

    if (!response.ok) return false;

    const data = await response.json();
    return Boolean(data && (data.blockID || data.block_header || data.block_header_raw));
  } catch (e) {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const resolveHost = async (index = 0) => {
  const nodes = buildNodes();

  if (index > 0) {
    return nodes[index] || nodes[0];
  }

  if (resolvedHost) return resolvedHost;
  if (resolvedHostPromise) return resolvedHostPromise;

  resolvedHostPromise = (async () => {
    for (const node of nodes) {
      if (await probe(node)) {
        resolvedHost = node;
        return node;
      }
    }

    resolvedHost = PUBLIC_NODE;
    return resolvedHost;
  })();

  return resolvedHostPromise;
};

export const getTronweb = async (wallet = config.WALLET_DEFAULT, red = 0) => {
  try {
    const fullHost = await resolveHost(red);

    const tronWeb = new TronWeb({
      fullHost,
    });

    tronWeb.setAddress(wallet);

    return tronWeb;
  } catch (e) {
    console.error(e);
    throw new Error("Error al crear objeto TronWeb");
  }
};