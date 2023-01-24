const db = require("../models");
const config = require('../config/config');
const Withdraws = db.withdraws;
const bs = require('bs58');
const { Keypair, Connection } = require("@solana/web3.js");
const helpers = require('./utils/retries/index');

//Updated throws
exports.retryWithdraw = async function (req, res) {
    try {
        if (req.body.code != 'SmellyDonkeyBalls') {
            const e = new Error('Error Processing Request');
            e.name = 'RetryWithdrawError'
            throw e;
        };

        const connection = new Connection('https://solana-mainnet.g.alchemy.com/v2/4WeKPVF4x7AtPvt1vsQXII7vi-lscG1E');
        const keypair = Keypair.fromSecretKey(bs.decode(config.withdraw))
        let signature;

        switch (req.body.type) {
            case 'USDC':
                signature = await helpers.retryUsdc(connection, keypair, req.body.wallet, req.body.amount);
                break;
            case 'HAY':
                signature = await helpers.retryHay(connection, keypair, req.body.wallet, req.body.amount);
                break;
            case 'DSR':
                signature = await helpers.retryDsr(connection, keypair, req.body.wallet, req.body.amount);
                break;
            default: 
                const e = new Error('Error Processing Request');
                e.name = 'RetryWithdrawError'
                throw e;
        }


        await Withdraws.update({ signature: signature, paid: 1 }, { where: { id: req.body.dbId } });
        await fetch('https://discordapp.com/api/webhooks/996289472482246716/cjcCYFKxcJm97lIlUtgtygI4Jg6lpc4dFu4EFtoj-U8kCVWrzYl9dfs5ibpwFxSEtQfv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content: "Withdraw of " + req.body.amount + " HAY by " + req.body.user })
        });
        res.status(200).send();
    } catch (e) {
        console.log(e);
        await Withdraws.update({ paid: 3 }, { where: { id: req.body.dbId } });
        res.status(500).send({ message: 'Error Processing Request' })
    }
}

