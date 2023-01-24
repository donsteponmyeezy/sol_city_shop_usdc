const db = require("../models");

const Deposit = db.deposits;
const Leaderboards = db.leaderboards;

exports.leaderboard = async function (req, res) {
    const data = await Leaderboards.findAll();
    res.status(200).send(data);
}

exports.user = async function (req, res) {
    console.log(req.body);
    let depositStore = [];

    const depos = await Deposit.findAll({ where: { user: req.body.username, paid: 1 } });
    depos.sort((a, b) => b.confirmation - a.confirmation);
    depos.forEach(data => {
        depositStore.push({
            signature: data.signature,
            price: data.price,
            type: data.type
        })
    });

    res.status(200).send({ deposits: depositStore });
}

exports.balanceFetch = async function (req, res) {
    try {
        const chipBalance = await fetch('https://game.solcitypc.app/PlayerBalances?' + new URLSearchParams({
            sessionId: req.body.session,
            idMember: req.body.user
        })).then(data => data.json());
        console.log(chipBalance);

        const usdcBalance = await fetch('https://game.solcitypc.app/PlayerBalances?' + new URLSearchParams({
            sessionId: req.body.session,
            idMember: req.body.user,
            currency: 'Euro'
        })).then(data => data.json());
        console.log(usdcBalance);

        const hayBalance = await fetch('https://game.solcitypc.app/PlayerBalances?' + new URLSearchParams({
            sessionId: req.body.session,
            idMember: req.body.user,
            currency: 'USD'
        })).then(data => data.json());
        console.log(hayBalance);

        const dsrBalance = await fetch('https://game.solcitypc.app/PlayerBalances?' + new URLSearchParams({
            sessionId: req.body.session,
            idMember: req.body.user,
            currency: 'Ethereum'
        })).then(data => data.json());

        res.status(200).send({
            message: 'Complete',
            balances: {
                pkr: chipBalance.Balance,
                usdc: usdcBalance.Balance,
                hay: hayBalance.Balance,
                dsr: dsrBalance.Balance
            }
        })
    } catch (e) {
        console.log(e);
        res.status(500).send({ message: 'Error Processing Request' })
    }

}