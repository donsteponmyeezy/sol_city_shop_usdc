module.exports = (sequelize, Sequelize) => {
    const Wallets = sequelize.define("wallets", {
        pubkey: {
            type: Sequelize.STRING
        },
        active: {
            type: Sequelize.INTEGER
        },
        user: {
            type: Sequelize.STRING
        },
        amount: {
            type: Sequelize.FLOAT
        },
        seed: {
            type: Sequelize.STRING
        },
        lastsig: {
            type: Sequelize.STRING
        },
        check: {
            type: Sequelize.INTEGER
        }
    }, {
        timestamps: false
    });
    return Wallets;
}