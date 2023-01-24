const config = require('../config/config');
const bs = require('bs58');
const db = require("../models");
const {
    Connection,
    Keypair,
    SystemProgram,
    Transaction,
    PublicKey,
    LAMPORTS_PER_SOL
} = require('@solana/web3.js');

const Wallets = db.wallets;
const NoTransfers = db.notransfers;
const Swaps = db.swaps;

async function transferToSwapWallet() {
    const activeWallets = Wallets.findAll({ where: { active: 2 } });
    const connection = new Connection('https://polished-green-meadow.solana-mainnet.quiknode.pro/1f6da89ca415d7fc83e2173513ed2f81dd0780b8/');
    for (const ele of activeWallets) {
        try {
            const base = Keypair.fromSecretKey(bs.decode(config.walletFinal));
            const derived = new PublicKey(ele.pubkey);
            const saveSomeGas = ele.amount - 0.01;

            const transaction = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: derived,
                    basePubkey: base.publicKey,
                    toPubkey: new PublicKey(user),
                    lamports: saveSomeGas * LAMPORTS_PER_SOL,
                    seed: ele.seed,
                    programId: SystemProgram.programId,
                })
            );
            const signature = await sendAndConfirmTransaction(connection, transaction, [base]);

            await NoTransfers.create({
                user: ele.user,
                wallet: ele.pubkey,
                amount: saveSomeGas,
                signature: signature
            });

            await Swaps.create({
                user: ele.user,
                type: 'SOL',
                swapAmount: saveSomeGas,
                bamboo: 0,
                sc: 0
            })

        } catch (e) {
            console.log(e);
        }
    }
}

transferToSwapWallet()