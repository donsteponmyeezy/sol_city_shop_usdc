const { Connection, PublicKey } = require('@solana/web3.js');
const walletSolCheck = require('../swaputils/noWalletCheck');
const helpers = require('../swaputils/promiseHelper');
const db = require("../models");
const Wallets = db.wallets;
const NoWalletDeposits = db.nowalletdeposits;

async function checkWallets() {
    const activeWallets = Wallets.findAll({ where: { active: 1 } });
    const connection = new Connection('https://polished-green-meadow.solana-mainnet.quiknode.pro/1f6da89ca415d7fc83e2173513ed2f81dd0780b8/');
    for (const ele of activeWallets) {
        try {
            const pubkey = new PublicKey(ele.pubkey);
            const [latestSignature] = await connection.getSignaturesForAddress(pubkey, { limit: 1 });
            if (latestSignature.signature != ele.lastsig) {
                const solPaid = await walletSolCheck.checkSol(connection, latestSignature.signature, ele.pubkey);
                const solPrice = await fetch("https://price.jup.ag/v1/price?id=sol").then(data => data.json());
                const swapValue = parseFloat((solPrice.data.price * solPaid).toFixed(2));
                const chips = parseFloat((swapValue - (swapValue / 100)).toFixed(2));

                const confirmation = await helpers.creditAccountChips(ele.user, solPaid, chips, 'SOL');

                await NoWalletDeposits.create({
                    user: ele.user,
                    wallet: ele.pubkey,
                    signature: latestSignature.signature,
                    amount: solPaid,
                    confirmation: confirmation
                });

                await Wallets.update({
                    active: 2,
                    amount: solPaid,
                    lastsig: latestSignature.signature,
                    check: 0
                },
                    {
                        where: {
                            id: ele.id
                        }
                    });

            } else if (ele.check === 10) {
                await Wallets.update({
                    active: 0,
                    user: 'none',
                    check: 0
                },
                    {
                        where: {
                            id: ele.id
                        }
                    })
            } else {
                await Wallets.update({ check: ele.check + 1 }, { where: { id: ele.id } })
            }
        } catch (e) {
            console.log(e);
        }
    }
}

checkWallets()