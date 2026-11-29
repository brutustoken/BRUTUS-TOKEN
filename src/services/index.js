import BigNumber from "bignumber.js";

import { getTronweb } from "./tronWebService";

const delay = (s) => {
  return new Promise((res) => setTimeout(res, s * 1000));
};

const normalizarNumero = (n, s = 6) => {
  return new BigNumber(n).shiftedBy(-s).toNumber();
};

const numberToStringCero = (n, s = 6) => {
  return new BigNumber(n).shiftedBy(s).dp(0).toString(10);
};

export default {
  getTronweb,
  delay,
  normalizarNumero,
  numberToStringCero,
};