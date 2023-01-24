const { Connection, Keypair, VersionedTransaction } = require('@solana/web3.js');
const bs = require('bs58');
const config = require('../config/config');
const helpers = require('../swaputils/promiseHelper');
const db = require('../models');
const Swaps = db.swaps;
const Signatures = db.signatures;

async function forgeSwap() {
    const [changed] = await Swaps.update({ paid: 2 }, { where: { paid: 0, type: 'FORGE' } });
    if (changed != 0) {
        try {
            const total = await Swaps.sum('swapAmount', { where: { paid: 2, type: 'FORGE' } });
            console.log(total);

            const connection = new Connection('https://solana-mainnet.g.alchemy.com/v2/4WeKPVF4x7AtPvt1vsQXII7vi-lscG1E');
            console.log("swapping " + total + " FORGE to USDC")
            const inputToken = "FoRGERiW7odcCBGU1bztZi16osPBHjxharvDathL5eds";
            const outputToken = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

            const { data } = await (
                await fetch(
                    'https://quote-api.jup.ag/v4/quote?' + new URLSearchParams({
                        inputMint: inputToken,
                        outputMint: outputToken,
                        amount: total * 1000000000,
                        slippageBps: 100,
                        enforceSingleTx: true
                    })
                )
            ).json()
            const routes = data;

            const transactions = await (
                await fetch('https://quote-api.jup.ag/v4/swap', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        route: routes[0],
                        userPublicKey: '3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93',
                        wrapUnwrapSOL: true,
                    })
                })
            ).json()

            const { swapTransaction } = transactions;
            const keypair = Keypair.fromSecretKey(bs.decode(config.wallet))
            const swapTransactionBuffer = Buffer.from(swapTransaction, 'base64');
            let transaction = VersionedTransaction.deserialize(swapTransactionBuffer);
            transaction.sign([keypair]);
            const rawTransaction = transaction.serialize();
            const txid = await connection.sendRawTransaction(rawTransaction, {
                skipPreflight: true,
                maxRetries: 2
            })

            await helpers.depositHelper(connection, txid);
            const swappedTransaction = await connection.getParsedTransaction(txid);
            const prebalance = swappedTransaction.meta.preTokenBalances.find(ele =>
                ele.owner === '3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93' &&
                ele.mint === 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');

            const postbalance = swappedTransaction.meta.postTokenBalances.find(ele =>
                ele.owner === '3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93' &&
                ele.mint === 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');

            const amountPaid = postbalance.uiTokenAmount.uiAmount - prebalance.uiTokenAmount.uiAmount;
            const Bamboos = parseFloat((amountPaid / 100).toFixed(2));
            const Scs = amountPaid - Bamboos;

            await Signatures.create({
                transaction: 'null',
                swapTx: txid,
                totalSwapped: amountPaid,
                bamboos: Bamboos,
                scs: Scs,
                paid: 0
            });

            await Swaps.update({ signature: txid, paid: 3 }, { where: { paid: 2, type: 'FORGE' } });
        } catch (e) {
            console.log(e);
            await Swaps.update({ paid: 0 }, { where: { paid: 2, type: 'FORGE' } })
        }
    }
}

forgeSwap()