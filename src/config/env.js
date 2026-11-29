const env = import.meta.env;
export let config = {
    WALLET_DEFAULT: "TWVVi4x2QNhRJyhqa7qrwM4aSXnXoUDDwY",

    LIST_TRONQL: env.VITE_LIST_TRONQL,

    SC: "TMGnBtzQufLp4GvCMBqFQGcV6nsXFNrWcs",//contrato BRUT/USDT
    SC2: "TMzxRLeBwfhm8miqm5v2qPw3P8rVZUa3x6",//contrato N°2 POOL Staking  BRST/TRX
    ProxySC2: "TRSWzPDgkEothRpgexJv7Ewsqo66PCqQ55",// POOL Staking  BRST/TRX Proxy
    ProxySC3: "TKSpw8UXhJYL2DGdBNPZjBfw3iRrVFAxBr",// Pool brst/trx retiradas rapidas
    SC3: "TV2oWfCNLtLDxu1AGJ2D4QJhdWagJN5Xqk",//contrato Mixtery box
    SC4: "TKghr3aZvCbo41c8y5vUXofChF1gMmjTHr",//contrato sorteo de loteria 15 dias Proxy

    USDT: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",//token trc20 USDT
    USDD: "TXDk8mbtRbXeYuMNS83CfKPaYYT8XWv9Hz",//token trc20 USDD
    BRUT: "TLGhEHUevHsfExxm4miyMxfmT5xumNr4BU",//token trc20 BRUT
    BRST: "TF8YgHqnJdWzCbUyouje3RYrdDKJYpGfB3",//token trc20 BRST
    APENFT: "TFczxzPhnThNSqr5by8tvxsdCFRRz6cPNq",//token de venta de mixtery box
    BRGY: "TGpQ3qap18rN1vMJj3pveMfqTeXDaKaDE7",//token NFT  BRGY 
    BRLT: "TBCp8r6xdZ34w7Gm3Le5pAjPpA3hVvFZFU",//token NFT LOTERIA 

    SUNSWAPV3: "TXF1xDbVGdxFGbovmmmXvBGu8ZiE3Lq4mR"//contrato SUNSWAPV3
}