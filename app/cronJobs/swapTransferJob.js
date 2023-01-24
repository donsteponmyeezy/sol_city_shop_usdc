const { Connection, Keypair, PublicKey, Transaction } = require('@solana/web3.js');
const { createTransferInstruction, TOKEN_PROGRAM_ID } = require("@solana/spl-token");
const bs = require('bs58');
const config = require('../config/config');
const helpers = require('../swaputils/promiseHelper');
const db = require('../models');
const Swaps = db.swaps;
const Signatures = db.signatures;

async function transferSwappedUsdc() {
    const needTransfers = await Signatures.findAll({ where: { paid: 0 } })
    if (needTransfers) {
        const connection = new Connection('https://solana-mainnet.g.alchemy.com/v2/4WeKPVF4x7AtPvt1vsQXII7vi-lscG1E');
        const keypair = Keypair.fromSecretKey(bs.decode(config.wallet));
        for (const ele of needTransfers) {
            try {
                const transaction = new Transaction().add(
                    createTransferInstruction(
                        new PublicKey('7RHMmjVWGJpJWGQtMea5dutx8VWcxQC4QNU5k7DLp5PM'),
                        new PublicKey('BUQm6jTchJCdH5NkBT9j985swP64n6Fbo33noPXza7Dc'),
                        keypair.publicKey,
                        ele.scs * 1000000,
                        [],
                        TOKEN_PROGRAM_ID
                    ),

                    createTransferInstruction(
                        new PublicKey('7RHMmjVWGJpJWGQtMea5dutx8VWcxQC4QNU5k7DLp5PM'),
                        new PublicKey('5Q6gXxJMFFQyfmHjdFUmgher6P37VtA5QQoL3q9PkEJJ'),
                        keypair.publicKey,
                        ele.bamboos * 1000000,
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
                await helpers.depositHelper(connection, signature);
                await Swaps.update({ paid: 1 }, { where: { signature: ele.swapTx, paid: 3 } });
                await Signatures.update({ transaction: signature, paid: 1 }, { where: { id: ele.id } })
            } catch (e) {
                console.log(e)
            }
        }
    }
}

transferSwappedUsdc()