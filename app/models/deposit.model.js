module.exports = (sequelize, Sequelize) => {
    const Deposits = sequelize.define("deposits", {
        signature: {
            type: Sequelize.STRING
        },
        user: {
            type: Sequelize.STRING
        },
        wallet: {
            type: Sequelize.STRING
        },
        paid: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        },
        check: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        },
        price: {
            type: Sequelize.FLOAT,
        },
        type: {
            type: Sequelize.STRING,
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
    return Deposits;
}