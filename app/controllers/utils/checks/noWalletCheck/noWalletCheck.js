const web3 = require('@solana/web3.js');

//sol swap
exports.checkSol = async function (connection, signature, address) {
    const transaction = await connection.getParsedTransaction(signature, 'confirmed');
    if (transaction === null) throw "Bad Transaction";
    const innerdata = transaction.transaction.message;
    if (innerdata.instructions.length != 1) {
        console.log("Transaction has more than the expected Instruction");
        const e = new Error("Transaction has more than the expected Instruction");
        e.name = 'InstructionError';
        throw e;

    } else if (innerdata.instructions[0].parsed.type != 'transfer') {
        console.log(innerdata.instructions[0].parsed.type);
        console.log("Transaction does not have the correct Instruction type");
        const e = new Error("Transaction does not have the correct Instruction type");
        e.name = 'InstructionError';
        throw e;
    }
    //change address
    if (innerdata.instructions[0].parsed.info.destination != address) {
        console.log("Bad Account Keys");
        const e = new Error("Bad Account Keys");
        e.name = 'InstructionError';
        throw e;
    }
    //change address
    const acckey = innerdata.accountKeys.findIndex(ele => ele.pubkey.toString() === address);
    const amountPaid = (transaction.meta.postBalances[acckey] - transaction.meta.preBalances[acckey]) / web3.LAMPORTS_PER_SOL;
    if (!amountPaid > 0) {
        console.log("Balance change undetected");
        const e = new Error("Balance change undetected");
        e.name = 'BalanceError';
        throw e;
    }
    console.log(amountPaid);
    return amountPaid;

}
