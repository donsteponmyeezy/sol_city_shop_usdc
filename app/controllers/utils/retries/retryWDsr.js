const { createAssociatedTokenAccountInstruction, createTransferInstruction, TOKEN_PROGRAM_ID, transfer, getAssociatedTokenAddress } = require("@solana/spl-token");
const { PublicKey, Transaction } = require('@solana/web3.js');

module.exports = async function (connection, keypair, userWallet, amount) {
    const dsrMintPublicKey = new PublicKey('CbHssNLvTWJKWgiqMwf38bUughYvcZKpX91qdd7qTm6b');
    const dsrTokenAccount = new PublicKey('GNuj4Q7QJdWzKoFffrRSWQXGnY8hGCD3CR7Ws8bKbvnp');
    const userPublicKey = new PublicKey(userWallet);

    const { value: [{ pubkey: userTokenAccount }] } = await connection.getTokenAccountsByOwner(userPublicKey, { mint: dsrMintPublicKey });

    //if yes transfer the token
    const signature = userTokenAccount ?
        await transfer(
            connection,
            keypair,
            dsrTokenAccount,
            userTokenAccount,
            keypair.publicKey,
            amount * 100
        )

        : await (async function () {

            const destination = await getAssociatedTokenAddress(
                dsrMintPublicKey,
                userPublicKey
            );

            const transaction = new Transaction().add(
                createAssociatedTokenAccountInstruction(
                    keypair.publicKey,
                    destination,
                    userPublicKey,
                    dsrMintPublicKey
                ),
                createTransferInstruction(
                    dsrTokenAccount,
                    destination,
                    keypair.publicKey,
                    amount * 100,
                    [],
                    TOKEN_PROGRAM_ID
                )
            );

            return await connection.sendTransaction(transaction, [keypair]);
        })();

    return signature;
}