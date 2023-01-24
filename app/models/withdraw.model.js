module.exports = (sequelize, Sequelize) => {
    const Withdraws = sequelize.define("withdraws", {
        user: {
            type: Sequelize.STRING
        },
        wallet: {
            type: Sequelize.STRING
        },
        amount: {
            type: Sequelize.INTEGER
        },
        signature: {
            type: Sequelize.STRING
        },
        time: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW,
        },
        paid: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        }
    }, {
        timestamps: false
    })
    return Withdraws;
}