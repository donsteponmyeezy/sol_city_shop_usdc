const db = require("../models");
const web3 = require('@solana/web3.js');
const Deposits = db.deposits;
const MiscDeposits = db.miscDeposits;
const checks = require('./utils/checks/checks');
const helpers = require('./utils/creditAccounts');
const miscChecks = require("./utils/checks/miscChecks");

//Updated throw. Added default to switch
//Added console.log
exports.depositRetry = async function (req, res) {
    try {
        if (req.body.code != 'SmellyDonkeyBalls') {
            const e = new Error('Error Processing Request');
            e.name = 'RetryDepositError';
            throw e;
        };

        const connection = new web3.Connection('https://solana-mainnet.g.alchemy.com/v2/4WeKPVF4x7AtPvt1vsQXII7vi-lscG1E', 'confirmed');
        for (const ele of req.body.signatures) {
            const deposit = await Deposits.findOne({
                where: {
                    signature: ele,
                    user: req.body.username,
                    paid: 0
                }
            })

            switch (deposit.type) {
                case 'USDC':
                    const usdcPaid = await checks.usdcCheck(connection, signature);
                    const usdcChips = parseFloat((usdcPaid - (usdcPaid / 100)).toFixed(2));
                    const udscConfirmation = await helpers.creditAccountUsdc(user, usdcChips);
                    await deposit.update({
                        price: usdcPaid,
                        paid: 2,
                        confirmation: udscConfirmation
                    });

                    break;

                case 'SOL':
                    const solPaid = await checks.solCheck(connection, signature);
                    const solChips = parseFloat((solPaid - (solPaid / 100)).toFixed(2));
                    const solConfirmation = await helpers.creditAccountUsdc(user, solChips);
                    await deposit.update({
                        price: solPaid,
                        paid: 2,
                        confirmation: solConfirmation
                    });
                    break;

                case 'DUST':
                    const dustPaid = await checks.dustCheck(connection, signature);
                    const dustChips = parseFloat((dustPaid - (dustPaid / 100)).toFixed(2));
                    const dustConfirmation = await helpers.creditAccountUsdc(user, dustChips);
                    await deposit.update({
                        price: dustPaid,
                        paid: 2,
                        confirmation: dustConfirmation
                    });
                    break;

                case 'FORGE':
                    const forgePaid = await checks.forgeCheck(connection, signature);
                    const forgeChips = parseFloat((forgePaid - (forgePaid / 100)).toFixed(2));
                    const forgeConfirmation = await helpers.creditAccountUsdc(user, forgeChips);
                    await deposit.update({
                        price: forgePaid,
                        paid: 2,
                        confirmation: forgeConfirmation
                    });
                    break;

                default:
                    const e = new Error('Error Processing Request');
                    e.name = 'RetryDepositError';
                    throw e;
            }
        }
        res.status(200).send();
    } catch (e) {
        console.log(e);
        res.status(500).send();
    }
}

exports.depositMiscRetry = async function (req, res) {
    try {
        if (req.body.code != 'SmellyDonkeyBalls') {
            const e = new Error('Error Processing Request');
            e.name = 'RetryDepositError';
            throw e;
        };

        const connection = new web3.Connection('https://solana-mainnet.g.alchemy.com/v2/4WeKPVF4x7AtPvt1vsQXII7vi-lscG1E', 'confirmed');
        for (const ele of req.body.signatures) {
            const deposit = await MiscDeposits.findOne({
                where: {
                    signature: ele,
                    user: req.body.username,
                    paid: 0
                }
            });

            try {
                switch (deposit.type) {
                    case 'HAY':
                        const hayPaid = await miscChecks.hayCheck(connection, deposit.signature);
                        const hayConfirmation = await helpers.creditAccountMisc(deposit.user, hayPaid, 'HAY');
                        await deposit.update({
                            amount: hayPaid,
                            paid: 1,
                            confirmation: hayConfirmation
                        });
                        break;

                    case 'DSR':
                        const dsrPaid = await miscChecks.dsrCheck(connection, deposit.signature);
                        const dsrConfirmation = await helpers.creditAccountMisc(deposit.user, dsrPaid, 'DSR');
                        await deposit.update({
                            amount: dsrPaid,
                            paid: 1,
                            confirmation: dsrConfirmation
                        });
                        break;

                    case '110':
                        await miscChecks.ticketOneCheck(connection, deposit.signature);
                        await helpers.creditTicket(deposit.user, '110');
                        await deposit.update({
                            amount: 110,
                            paid: 1,
                        });
                        break;

                    case '1100':
                        await miscChecks.ticketTwoCheck(connection, deposit.signature);
                        await helpers.creditTicket(deposit.user, '1100');
                        await deposit.update({
                            amount: 1100,
                            paid: 1,
                        });
                        break;
                }
            } catch (e) {
                console.log(e);
                await deposit.update({ paid: 3 });
                throw 'Error Processing Request';
            }
        }

        res.status(200).send();
    } catch (e) {
        console.log(e);
        res.status(500).send();
    }
}

