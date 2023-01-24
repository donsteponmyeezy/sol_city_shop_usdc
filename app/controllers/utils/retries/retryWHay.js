const { createAssociatedTokenAccountInstruction, createTransferInstruction, TOKEN_PROGRAM_ID, transfer, getAssociatedTokenAddress } = require("@solana/spl-token");
const { PublicKey, Transaction } = require('@solana/web3.js');

module.exports = async function (connection, keypair, userWallet, amount) {
    const hayPublicKey = new PublicKey('HAYsDsV8uQVJcrM3NMYrHZUvxoTSfhfns6yNxhPGZyiq');
    const hayTokenAccount = new PublicKey('EV5PnFV9RWSfhMyHPe32MjWSjWaWJ6ZNNggQcGNEnkY');
    const userPublicKey = new PublicKey(userWallet);

    const { value: [{ pubkey: userTokenAccount }] } = await connection.getTokenAccountsByOwner(userPublicKey, { mint: hayPublicKey });

    //if yes transfer the token
    const signature = userTokenAccount ?
        await transfer(
            connection,
            keypair,
            hayTokenAccount,
            userTokenAccount,
            keypair.publicKey,
            amount * 1000000000
        )

        : await (async function () {

            const destination = await getAssociatedTokenAddress(
                hayPublicKey,
                userPublicKey
            );

            const transaction = new Transaction().add(
                createAssociatedTokenAccountInstruction(
                    keypair.publicKey,
                    destination,
                    userPublicKey,
                    hayPublicKey
                ),
                createTransferInstruction(
                    hayTokenAccount,
                    destination,
                    keypair.publicKey,
                    amount * 1000000000,
                    [],
                    TOKEN_PROGRAM_ID
                )
            );

            return await connection.sendTransaction(transaction, [keypair]);
        })();

        return signature;
}