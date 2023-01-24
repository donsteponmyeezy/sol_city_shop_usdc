
module.exports = async function (connection, signature) {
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
    if (innerdata.instructions[0].parsed.info.destination != '3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93') {
        console.log("Bad Account Keys");
        const e = new Error("Bad Account Keys");
        e.name = 'InstructionError';
        throw e;
    }
    //change address
    const acckey = innerdata.accountKeys.findIndex(ele => ele.pubkey.toString() === '3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93');
    const amountPaid = (transaction.meta.postBalances[acckey] - transaction.meta.preBalances[acckey]) / 1000000000;
    if (!amountPaid > 0) {
        console.log("Balance change undetected");
        const e = new Error("Balance change undetected");
        e.name = 'BalanceError';
        throw e;
    }
    console.log(amountPaid);
    return amountPaid;
}