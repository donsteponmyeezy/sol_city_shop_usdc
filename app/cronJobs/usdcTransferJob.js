const { Connection, Keypair, PublicKey, Transaction } = require('@solana/web3.js');
const { createTransferInstruction, TOKEN_PROGRAM_ID } = require("@solana/spl-token");
const bs = require('bs58');
const config = require('../config/config');
const helpers = require('../swaputils/promiseHelper');
const db = require('../models');
const Deposits = db.deposits;

async function transferUsdc() {
    const [changed] = await Deposits.update({ paid: 3 }, { where: { paid: 2, type: 'USDC' } });
    if (changed != 0) {
        try {
            const total = await Deposits.sum('price', { where: { paid: 3, type: 'USDC' } });

            const connection = new Connection('https://solana-mainnet.g.alchemy.com/v2/4WeKPVF4x7AtPvt1vsQXII7vi-lscG1E');
            const Bamboos = parseFloat((total / 100).toFixed(2));
            const Scs = parseFloat((total - Bamboos).toFixed(2));

            const keypair = Keypair.fromSecretKey(bs.decode(config.wallet));
            const transaction = new Transaction().add(
                createTransferInstruction(
                    new PublicKey('7RHMmjVWGJpJWGQtMea5dutx8VWcxQC4QNU5k7DLp5PM'),
                    new PublicKey('BUQm6jTchJCdH5NkBT9j985swP64n6Fbo33noPXza7Dc'),
                    keypair.publicKey,
                    Scs * 1000000,
                    [],
                    TOKEN_PROGRAM_ID
                ),

                createTransferInstruction(
                    new PublicKey('7RHMmjVWGJpJWGQtMea5dutx8VWcxQC4QNU5k7DLp5PM'),
                    new PublicKey('5Q6gXxJMFFQyfmHjdFUmgher6P37VtA5QQoL3q9PkEJJ'),
                    keypair.publicKey,
                    Bamboos * 1000000,
                    [],
                    TOKEN_PROGRAM_ID
                ),
            );
            const recentBlockhash = await connection.getLatestBlockhash();
            transaction.recentBlockhash = recentBlockhash.blockhash;
            transaction.feePayer = keypair.publicKey;
            transaction.sign([keypair]);
            const serialized = transaction.serialize();
            const signature = await connection.sendRawTransaction(serialized, { skipPreflight: true });
            await helpers.depositHelper(connection, signature)
            await Deposits.update({ paid: 1 }, { where: { paid: 3, type: 'USDC' } })

        } catch (e) {
            console.log(e);
            await Deposits.update({ paid: 2 }, { where: { paid: 3, type: 'USDC' } })
        }
    }

}

transferUsdc()