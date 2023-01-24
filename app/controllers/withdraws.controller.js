const withdrawTypes = require('./utils/withdraws');

exports.withdraw = async function (req, res) {
    console.log('User: ' + req.body.data.user + ' withdraws ' + req.body.data.amount + ' ' + req.body.type);
    try {
        let signature;
        switch (req.body.type) {

            case 'USDC':
                signature = await withdrawTypes.usdc(req.body.data);
                break;

            case 'HAY':
                signature = await withdrawTypes.hay(req.body.data)
                break;

            case 'DSR':
                signature = await withdrawTypes.dsr(req.body.data);
                break;

            default:
                const e = new Error('Invalid Request');
                e.name = 'RequestError';
                throw e;
        }

        console.log('Confirimed Withdraw for User: ' + req.body.data.user + ' ' + req.body.data.amount + ' ' + req.body.type);
        res.status(200).send({ message: 'Complete', newBalance: req.body.data.amount, signature: signature});
    } catch (e) {
        console.log(e);
        res.status(500).send({ message: 'Error Processing Request' })
    }

}

