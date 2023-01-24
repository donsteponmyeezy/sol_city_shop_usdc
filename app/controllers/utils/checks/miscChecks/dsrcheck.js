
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

    if (!innerdata.instructions[0].parsed.info.mint === 'CbHssNLvTWJKWgiqMwf38bUughYvcZKpX91qdd7qTm6b') {
        console.log("Bad Account Keys");
        const e = new Error("Bad Account Keys");
        e.name = 'InstructionError';
        throw e;
    }

    //change address
    if (innerdata.instructions[0].parsed.info.destination != 'Br9p7DiDbFM2XzP5rczRe1ig1DWLqPoMiHqUenu7Uagy') {
        console.log("Bad Account Keys");
        const e = new Error("Bad Account Keys");
        e.name = 'InstructionError';
        throw e;
    }

    //change address
    const prebalance  = transaction.meta.preTokenBalances.find(ele => ele.owner === '3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93');
    const postbalance = transaction.meta.postTokenBalances.find(ele => ele.owner === '3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93');
    const amountPaid = parseFloat((postbalance.uiTokenAmount.uiAmount - prebalance.uiTokenAmount.uiAmount).toFixed(2));
    if (!amountPaid > 0) {
        console.log("Balance change undetected");
        const e = new Error("Balance change undetected");
        e.name = 'BalanceError';
        throw e;
    }
    console.log(amountPaid);
    return amountPaid;
}