module.exports = (sequelize, Sequelize) => {
    const NoWalletDeposits = sequelize.define("nowalletdeposits", {
        user: {
            type: Sequelize.STRING
        },
        wallet: {
            type: Sequelize.STRING
        },
        signature: {
            type: Sequelize.STRING
        },
        amount: {
            type: Sequelize.FLOAT,
        },
        confirmation: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        },
        time: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW,
          }
    }, {
        timestamps: false
    });
    return NoWalletDeposits;
}