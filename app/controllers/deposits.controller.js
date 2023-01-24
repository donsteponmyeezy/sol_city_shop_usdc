const depositTypes = require('./utils/deposits');

exports.deposits = async function (req, res) {
    console.log('User: ' + req.body.user + ' deposits ' + req.body.price + ' ' + req.body.type);
    try {
        let chipsAdded;

        switch (req.body.type) {
            case 'USDC':
                chipsAdded = await depositTypes.usdcDeposit(req.body.transaction, req.body.user)
                break;

            case 'SOL':
                chipsAdded = await depositTypes.solDeposit(req.body.transaction, req.body.user)
                break;

            case 'DUST':
                chipsAdded = await depositTypes.tokenDeposit(req.body.transaction, req.body.user, depositTypes.data.dust)
                break;

            case 'FORGE':
                chipsAdded = await depositTypes.tokenDeposit(req.body.transaction, req.body.user, depositTypes.data.forge)
                break;

            case 'HAY':
                chipsAdded = await depositTypes.miscDeposit(req.body.transaction, req.body.user, depositTypes.data.hay)
                break;

            case 'DSR':
                chipsAdded = await depositTypes.miscDeposit(req.body.transaction, req.body.user, depositTypes.data.dsr)
                break;

            case '110':
                await depositTypes.miscDeposit(req.body.transaction, req.body.user, depositTypes.data.ticketOne)
                break;

            case '1100':
                await depositTypes.miscDeposit(req.body.transaction, req.body.user, depositTypes.data.ticketTwo)
                break;

            default:
                const e = new Error('Invalid Request');
                e.name = 'RequestError';
                throw e;
        }

        console.log('Confirmed Deposit for User: ' + req.body.user + ' ' + req.body.price + ' ' + req.body.type);
        res.status(200).send({
            message: 'Complete',
            newBalance: chipsAdded ? chipsAdded : 0
        })

    } catch (e) {
        console.log(e.message);
        console.log(e.name);
        res.status(500).send({ message: "Some error occurred while depositing" })
    }

}
