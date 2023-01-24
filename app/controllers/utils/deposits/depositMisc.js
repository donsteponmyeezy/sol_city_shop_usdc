const { Connection, PublicKey, Transaction, sendAndConfirmRawTransaction } = require('@solana/web3.js');
const { decodeTransferInstruction } = require("@solana/spl-token");
const bs = require('bs58');
const db = require("../../../models");
const MiscDeposits = db.deposits;
const { creditAccountMisc, creditTicket } = require('../creditAccounts');

module.exports = async function checkMisc(encodedTransaction, user, data) {
    const connection = new Connection('https://solana-mainnet.g.alchemy.com/v2/4WeKPVF4x7AtPvt1vsQXII7vi-lscG1E');
    const depositWallet = new PublicKey(data.wallet);
    const deserializedTransaction = Transaction.from(bs.decode(encodedTransaction));
    console.log(deserializedTransaction)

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

    const deposit = await MiscDeposits.create({
        signature: signature,
        user: user,
        wallet: testInstruction.keys.owner.pubkey.toString(),
        type: data.type,
    });

    const amountPaid = parseFloat(parseFloat(testInstruction.data.amount.toString() / data.decimals));
    const confirmation = data.ticket ?
        await creditAccountMisc(user, amountPaid, data.type) :
        await creditTicket(user, data.type);

    await deposit.update({
        paid: 1,
        confirmation: confirmation,
        price: amountPaid
    });

    console.log("Confirmed Deposit: " + signature);
    if(data.ticket) return amountPaid;
}