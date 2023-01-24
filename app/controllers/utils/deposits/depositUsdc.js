const { Connection, PublicKey, Transaction, sendAndConfirmRawTransaction } = require('@solana/web3.js');
const { decodeTransferInstruction } = require("@solana/spl-token");
const bs = require('bs58');
const db = require("../../../models");
const Deposits = db.deposits;
const { creditAccountUsdc } = require('../creditAccounts');

module.exports = async function checkUsdc(encodedTransaction, user) {
    const connection = new Connection('https://solana-mainnet.g.alchemy.com/v2/4WeKPVF4x7AtPvt1vsQXII7vi-lscG1E');
    const depositWallet = new PublicKey('7RHMmjVWGJpJWGQtMea5dutx8VWcxQC4QNU5k7DLp5PM');
    const deserializedTransaction = Transaction.from(bs.decode(encodedTransaction));

    if (deserializedTransaction.instructions.length != 1) {
        console.log("Transaction has more than the expected Instruction");
        const e = new Error("Transaction has more than the expected Instruction");
        e.name = 'InstructionError';
        throw e;
    }

    const testInstruction = decodeTransferInstruction(deserializedTransaction.instructions[0]);
    console.log(testInstruction);
    if (testInstruction.keys.destination.pubkey.toString() != depositWallet.toString()) {
        console.log("Bad Account Keys");
        const e = new Error("Bad Account Keys");
        e.name = 'InstructionError';
        throw e;
    }

    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash()
    const signature = await sendAndConfirmRawTransaction(
        connection,
        bs.decode(encodedTransaction),
        {
            blockhash: blockhash,
            lastValidBlockHeight: lastValidBlockHeight,
            signature: deserializedTransaction.signature
        },
        { skipPreflight: true }
    );
    const deposit = await Deposits.create({
        signature: signature,
        user: user,
        wallet: testInstruction.keys.owner.pubkey.toString(),
        type: 'USDC',
    });

    const usdcPaid = parseFloat(parseFloat(testInstruction.data.amount.toString() / 1000000));
    const confirmation = await creditAccountUsdc(user, usdcPaid);

    await deposit.update({
        paid: 2,
        confirmation: confirmation,
        price: usdcPaid
    });

    console.log("Confirmed Deposit: " + signature);
    return usdcPaid;
}