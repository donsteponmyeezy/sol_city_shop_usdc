const db = require("../models");
const Wallets = db.wallets;


exports.nowalletAssign = async function (req, res) {
    try {
        const wallet = await Wallets.findOne({ order: db.sequelize.random(), where: { active: 0 } });
        await wallet.update({ active: 1, user: req.body.user });
        res.status(200).sent({ message: 'Complete', address: wallet.pubkey })
    } catch (e) {
        res.status(500).send({ message: 'Error Invalid Request' })
    }
}