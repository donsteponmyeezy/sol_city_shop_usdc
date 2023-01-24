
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

    if (!innerdata.instructions[0].parsed.info.mint === '3PzFGDAb6VL42b1hU3PekuXKUVaG9xqoCay8yqhic2iR') {
        console.log("Bad Account Keys");
        const e = new Error("Bad Account Keys");
        e.name = 'InstructionError';
        throw e;
    }

    if (innerdata.instructions[0].parsed.info.destination != 'DNhTB1FTsDWryrkUrB9LoPzcxwgLTvnZAKzSG9Bie4E8') {
        console.log("Bad Account Keys");
        const e = new Error("Bad Account Keys");
        e.name = 'InstructionError';
        throw e;
    }

    const prebalance  = transaction.meta.preTokenBalances.find(ele => ele.owner === 'Ay5GMdLif2Qi3gThP9uAEL3ySBNbcKonHeC2LHTwq6BQ');
    const postbalance = transaction.meta.postTokenBalances.find(ele => ele.owner === 'Ay5GMdLif2Qi3gThP9uAEL3ySBNbcKonHeC2LHTwq6BQ');
    const amountPaid = postbalance.uiTokenAmount.uiAmount - prebalance.uiTokenAmount.uiAmount;
    if (!amountPaid === 1) {
        console.log("Balance change undetected");
        const e = new Error("Balance change undetected");
        e.name = 'BalanceError';
        throw e;
    }
}