const { createAssociatedTokenAccountInstruction, createTransferInstruction, TOKEN_PROGRAM_ID, transfer, getAssociatedTokenAddress } = require("@solana/spl-token");
const { PublicKey, Transaction } = require('@solana/web3.js');

module.exports = async function (connection, keypair, userWallet, amount) {
    const mintPublicKey = new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
    const fromTokenAccount = new PublicKey('7RHMmjVWGJpJWGQtMea5dutx8VWcxQC4QNU5k7DLp5PM');
    const userPublicKey = new PublicKey(userWallet);

    const { value: [{ pubkey: userTokenAccount }] } = await connection.getTokenAccountsByOwner(userPublicKey, { mint: mintPublicKey });

    //if yes transfer the token
    const signature = userTokenAccount ?
        await transfer(
            connection,
            keypair,
            fromTokenAccount,
            userTokenAccount,
            keypair.publicKey,
            amount * 100
        )

        : await (async function () {

            const destination = await getAssociatedTokenAddress(
                mintPublicKey,
                userPublicKey
            );

            const transaction = new Transaction().add(
                createAssociatedTokenAccountInstruction(
                    keypair.publicKey,
                    destination,
                    userPublicKey,
                    mintPublicKey
                ),
                createTransferInstruction(
                    fromTokenAccount,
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