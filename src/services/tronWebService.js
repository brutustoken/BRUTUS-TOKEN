import { TronWeb } from "tronweb";
import { config } from "../config/env";

const getRed = (index = 0) => {
  try {
    let tokenList = config.LIST_TRONQL || "";
    tokenList = tokenList.split(",");

    if (index > tokenList.length) index = tokenList.length - 1;

    let url = "https://" + tokenList[index] + ".mainnet.tron.tronql.com/";

    return url;
  } catch (e) {
    console.error(e);
    throw new Error("Error al obtener red de tronql");
  }
};

export const getTronweb = async (wallet = config.WALLET_DEFAULT, red = 0) => {
  try {
    const tronWeb = new TronWeb({
      fullHost: getRed(red),
    });

    tronWeb.setAddress(wallet);

    return tronWeb;
  } catch (e) {
    console.error(e);
    throw new Error("Error al crear objeto TronWeb");
  }
};