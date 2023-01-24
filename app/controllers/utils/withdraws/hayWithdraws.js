const db = require('../../../models');
const config = require('../../../config/config');
const Withdraws = db.withdraws;
const bs = require('bs58');
const { createAssociatedTokenAccountInstruction, createTransferInstruction, TOKEN_PROGRAM_ID, transfer, getAssociatedTokenAddress } = require("@solana/spl-token");
const { PublicKey, Transaction, Keypair, Connection } = require("@solana/web3.js");
const mintPublicKey = new PublicKey('HAYsDsV8uQVJcrM3NMYrHZUvxoTSfhfns6yNxhPGZyiq');
const fromTokenAccount = new PublicKey('3qb7BpFnCcJxjNW1xwb2TsSG6eKNTr6BGNnSQmzRnxD8');

//Updated throws
module.exports = async function (data) {
    const balanceCheck = await fetch('https://game.solcitypc.app/PlayerBalances?' + new URLSearchParams({
        sessionId: data.session,
        idMember: data.user,
        currency: 'USD'
    })).then(data => data.json());

    if (balanceCheck.Balance < data.amount) {
        const e = new Error('Not Enough Funds for Withdraw');
        e.name = 'InvalidAmount';
        throw e;
    };

    const transferInfo = await fetch('https://game.solcitypc.app/Transfer?' + new URLSearchParams({
        sessionId: data.session,
        memberName: config.Account,
        amount: data.amount,
        currency: 'USD'
    }));

    if (!transferInfo.ok) {
        const e = new Error('Error Sending Funds');
        e.name = 'SendingError';
        throw e;
    };

    const withdraw = await Withdraws.create({
        user: data.user,
        wallet: data.wallet,
        amount: data.amount
    });

    const connection = new Connection('https://solana-mainnet.g.alchemy.com/v2/i4Arob1qqRpm60e647jKtnbS20eLrsW6');
    const keypair = Keypair.fromSecretKey(bs.decode(config.wallet))
    const userWallet = new PublicKey(data.wallet);
    const userTokenAccount = new PublicKey(data.tokenAccount);
    let signature;

    if (data.account) {
        signature = await transfer(
            connection,
            keypair,
            fromTokenAccount,
            userTokenAccount,
            keypair.publicKey,
            data.amount * 1000000000
        )
    } else {
        const transaction = new Transaction().add(
            createAssociatedTokenAccountInstruction(
                keypair.publicKey,
                userTokenAccount,
                userWallet,
                mintPublicKey
            ),
            createTransferInstruction(
                fromTokenAccount,
                userTokenAccount,
                keypair.publicKey,
                data.amount * 1000000000,
                [],
                TOKEN_PROGRAM_ID
            )
        );
        signature = await connection.sendTransaction(transaction, [keypair]);
    }

    if (!signature) {
        throw 'Error Sending Transaction'
    }

    await withdraw.update({ signature: signature, paid: 1 });
    console.log('Confirmed Withdraw: ' + signature);
    await fetch('https://discordapp.com/api/webhooks/996289472482246716/cjcCYFKxcJm97lIlUtgtygI4Jg6lpc4dFu4EFtoj-U8kCVWrzYl9dfs5ibpwFxSEtQfv', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: "Withdraw of " + data.amount + "  HAY by " + data.user })
    });

    return signature;
}
