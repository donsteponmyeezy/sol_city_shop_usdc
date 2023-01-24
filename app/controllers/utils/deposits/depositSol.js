const { Connection, PublicKey, Transaction, SystemInstruction, sendAndConfirmRawTransaction } = require('@solana/web3.js');
const bs = require('bs58');
const db = require("../../../models");
const Deposits = db.deposits;
const Swaps = db.swaps;
const { creditAccountChips } = require('../creditAccounts');

module.exports = async function checkSol(encodedTransaction, user) {
    const connection = new Connection('https://polished-green-meadow.solana-mainnet.quiknode.pro/1f6da89ca415d7fc83e2173513ed2f81dd0780b8/');
    const depositWallet = new PublicKey('3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93');
    const deserializedTransaction = Transaction.from(bs.decode(encodedTransaction));

    if (deserializedTransaction.instructions.length != 1) {
        console.log("Transaction has more than the expected Instruction");
        const e = new Error("Transaction has more than the expected Instruction");
        e.name = 'InstructionError';
        throw e;
    }

    const testInstruction = SystemInstruction.decodeTransfer(deserializedTransaction.instructions[0]);
    if (testInstruction.toPubkey.toString() != depositWallet.toString()) {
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
            signature: bs.encode(deserializedTransaction.signature)
        },
        { skipPreflight: true }
    );

    const deposit = await Deposits.create({
        signature: signature,
        user: user,
        wallet: testInstruction.fromPubkey.toString(),
        type: 'SOL',
    });

    console.log('Please')

    const solPaid = parseFloat(testInstruction.lamports.toString() / 1000000000);
    const solPrice = await fetch("https://price.jup.ag/v1/price?id=So11111111111111111111111111111111111111112").then(data => data.json());
    const swapValue = parseFloat((solPrice.data.price * solPaid).toFixed(2));
    const Scs = parseFloat((swapValue - (swapValue / 100)).toFixed(2));
    const confirmation = await creditAccountChips(user, solPaid, swapValue, 'SOL');
    console.log(solPaid);
    console.log(swapValue)
    console.log(Scs);
    console.log(confirmation);
    console.log(parseFloat((swapValue / 100).toFixed(2)))

    const swap = await Swaps.create({
        user: user,
        type: 'SOL',
        swapAmount: solPaid,
        bamboo: parseFloat((swapValue / 100).toFixed(2)),
        sc: Scs
    });

    console.log(swap.id)

    await deposit.update({
        paid: 2,
        confirmation: confirmation,
        price: solPaid
    });

    console.log("Confirmed Deposit: " + signature);
    return swapValue;
}

//curl -X GET https://game.solcitypc.app/PlayerBalances?sessionId=88927d8a6e504012a75834ee14d0c3cb&idMember=Glaucus&currency=USD -H "Accept: application/json" -H "Content-type: application/json"